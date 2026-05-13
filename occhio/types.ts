
export interface InventoryItem {
  id: string;
  tag: string;
  brand: string;
  model: string;
  quantity: number;
  price: number;
}

export interface User {
  username: string;
  isAuthenticated: boolean;
}
