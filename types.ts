
export type Category = 'Phones' | 'Laptops' | 'Accessories' | 'Consoles' | 'Services';

export interface Product {
  id: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  image: string;
  stock: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
}

export interface CartItem extends Product {
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  date: string;
}

export interface RepairRequest {
  id: string;
  userId: string;
  device: string;
  issue: string;
  status: 'Received' | 'Diagnosing' | 'In Repair' | 'Ready' | 'Completed';
  date: string;
  image?: string;
  aiDiagnosis?: string;
}
