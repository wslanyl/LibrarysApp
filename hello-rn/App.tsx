import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
} from "react-native";

type Book = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  isbn?: string[];
};

const OPEN_LIBRARY_API = "https://openlibrary.org";
const DEFAULT_SEARCH_TERM = "programação";

export default function App() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [searchTerm, setSearchTerm] = useState(DEFAULT_SEARCH_TERM);

  async function loadBooks() {
    setLoading(true);
    const API_URL = `${OPEN_LIBRARY_API}/search.json?q=${DEFAULT_SEARCH_TERM}&limit=20`;
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`Erro de rede: ${res.status}`);
      const data: { docs: Book[] } = await res.json();
      setBooks(data.docs || []);
      setSearchTerm(DEFAULT_SEARCH_TERM);
    } catch (error) {
      console.error("Erro ao carregar dados da API:", error);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  const filteredBooks = useMemo(() => {
    if (!query) return books;
    const lowerCaseQuery = query.toLowerCase();
    return books.filter((b) => b.title.toLowerCase().includes(lowerCaseQuery));
  }, [books, query]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loadingText}>
          Carregando livros sobre "{searchTerm}"...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Biblioteca Digital</Text>
      <TextInput
        placeholder="🔍 Buscar por título localmente..."
        value={query}
        onChangeText={setQuery}
        style={styles.input}
      />
      <Text style={styles.resultInfo}>
        Exibindo <Text style={styles.resultCount}>{filteredBooks.length}</Text> resultados (Busca inicial: "{searchTerm}")
      </Text>
      {filteredBooks.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>
            Nenhum livro encontrado com o título "{query}".
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredBooks}
          keyExtractor={(item) => item.key}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.author_name && (
                <Text style={styles.cardAuthor}>
                  Autor(es): {item.author_name.join(", ")}
                </Text>
              )}
              <View>
                {item.first_publish_year && (
                  <Text style={styles.cardDetail}>
                    Ano: {item.first_publish_year}
                  </Text>
                )}
                {item.isbn && item.isbn.length > 0 && (
                  <Text style={styles.cardDetail}>
                    ISBN: {item.isbn[0]}
                  </Text>
                )}
              </View>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 32 }}
        />
      )}
      <TouchableOpacity
        onPress={loadBooks}
        disabled={loading}
        style={[styles.button, loading && styles.buttonDisabled]}
      >
        {loading ? (
          <>
            <ActivityIndicator color="#fff" />
            <Text style={styles.buttonText}> Recarregando...</Text>
          </>
        ) : (
          <Text style={styles.buttonText}>Recarregar Lista</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb", padding: 16 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb" },
  loadingText: { marginTop: 16, color: "#555", fontSize: 16 },
  title: { fontSize: 28, fontWeight: "bold", color: "#222", marginBottom: 16, textAlign: "center" },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1d5db",
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  resultInfo: { textAlign: "center", color: "#6b7280", marginBottom: 8 },
  resultCount: { color: "#2563eb", fontWeight: "bold" },
  emptyBox: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 24,
    alignItems: "center",
    marginTop: 32,
  },
  emptyText: { color: "#6b7280", fontSize: 16, textAlign: "center" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: "#2563eb",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: { fontSize: 18, fontWeight: "bold", color: "#222" },
  cardAuthor: { color: "#2563eb", fontWeight: "500", marginBottom: 4 },
  cardDetail: { color: "#555", fontSize: 14 },
  button: {
    marginTop: 16,
    backgroundColor: "#22c55e",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonDisabled: { backgroundColor: "#a1a1aa" },
  buttonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});