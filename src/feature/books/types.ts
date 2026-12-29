export type Book = {
  title: string; contents: string; url: string; isbn: string; datetime: string;
  authors: string[]; publisher: string; translators: string[];
  price: number; sale_price: number; thumbnail: string; status: string;
};
export type SearchTarget = '' | 'title' | 'person' | 'publisher' | 'isbn';
export type SearchInput = { query: string; target: SearchTarget; sort: 'accuracy' | 'latest' };
export type BooksResponse = { documents: Book[]; meta: { total_count: number; pageable_count: number; is_end: boolean } };
