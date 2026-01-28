export interface Record {
  id?: number;
  recordTitle: string;
  artist: string;
  format: string;
  genre: string;
  releaseYear: number;
  price: number;
  stockQuantity: number;
  customerId?: string;
  customerFirstName?: string;
  customerLastName?: string;
  customerContactNumber?: string;
  customerEmail?: string;
}

export interface Format {
  id: number;
  name: string;
}

export interface Genre {
  id: number;
  name: string;
}






