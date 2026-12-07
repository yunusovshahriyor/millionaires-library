import { ref, get } from 'firebase/database';
import { realtimeDb, firebaseReady } from '../lib/firebase';
import { getUserProfile } from './auth';

export interface OrderItem {
  bookId: string;
  price: number;
  discount?: number;
}

export interface Order {
  id: string;
  userId: string;
  sellerId?: string;
  books: OrderItem[];
  totalAmount: number;
  discountAmount: number;
  finalAmount: number;
  status: 'pending' | 'completed' | 'cancelled';
  paymentMethod: 'card' | 'premium' | 'wallet' | 'dushanbe-city';
  createdAt: string;
  completedAt?: string;
}

export interface OrderWithUser extends Order {
  userEmail?: string;
  userDisplayName?: string;
}

// Гирифтани фурушҳои фурушанда
export const getSellerOrders = async (sellerId: string): Promise<OrderWithUser[]> => {
  if (!realtimeDb || !firebaseReady) {
    return [];
  }

  try {
    const ordersRef = ref(realtimeDb, `Orders/${sellerId}`);
    const snapshot = await get(ordersRef);
    
    if (!snapshot.exists()) {
      return [];
    }

    const orders = snapshot.val() as Record<string, any>;
    const filteredOrders = Object.values(orders)
      .filter((order: any) => order.status === 'completed')
      .map((order: any) => {
        // Табдил додани структураи нав ба структураи қадим барои мувофиқият
        return {
          id: order.id,
          userId: order.userId,
          sellerId: sellerId,
          books: [{
            bookId: order.bookId,
            price: order.price
          }],
          totalAmount: order.totalAmount,
          discountAmount: order.discountAmount || 0,
          finalAmount: order.finalAmount,
          status: order.status,
          paymentMethod: order.paymentMethod,
          createdAt: order.createdAt,
          completedAt: order.completedAt
        } as Order;
      });
    
    // Илова кардани маълумоти корбар
    const ordersWithUsers = await Promise.all(
      filteredOrders.map(async (order) => {
        try {
          const userProfile = await getUserProfile(order.userId);
          return {
            ...order,
            userEmail: userProfile?.email || '',
            userDisplayName: userProfile?.displayName || 'Номаълум',
          } as OrderWithUser;
        } catch (error) {
          return {
            ...order,
            userEmail: '',
            userDisplayName: 'Номаълум',
          } as OrderWithUser;
        }
      })
    );
    
    return ordersWithUsers.sort((a, b) => 
      new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime()
    );
  } catch (error) {
    console.error('Хатогие дар гирифтани фурушҳо:', error);
    return [];
  }
};

// Гирифтани ҳамаи фурушҳои анҷомшуда (барои админ)
export const getAllCompletedOrders = async (): Promise<OrderWithUser[]> => {
  if (!realtimeDb || !firebaseReady) {
    return [];
  }

  try {
    const ordersRef = ref(realtimeDb, 'Orders');
    const snapshot = await get(ordersRef);
    
    if (!snapshot.exists()) {
      return [];
    }

    const allOrders = snapshot.val() as Record<string, Record<string, any>>;
    const filteredOrders: Order[] = [];

    // Ҷустуҷӯи Order-ҳои анҷомшуда дар ҳамаи sellerId-ҳо
    for (const [sellerId, orders] of Object.entries(allOrders)) {
      for (const [orderId, orderData] of Object.entries(orders)) {
        if (orderData.status === 'completed') {
          // Табдил додани структураи нав ба структураи қадим барои мувофиқият
          filteredOrders.push({
            id: orderId,
            userId: orderData.userId,
            sellerId: sellerId,
            books: [{
              bookId: orderData.bookId,
              price: orderData.price
            }],
            totalAmount: orderData.totalAmount,
            discountAmount: orderData.discountAmount || 0,
            finalAmount: orderData.finalAmount,
            status: orderData.status,
            paymentMethod: orderData.paymentMethod,
            createdAt: orderData.createdAt,
            completedAt: orderData.completedAt
          } as Order);
        }
      }
    }
    
    // Илова кардани маълумоти корбар
    const ordersWithUsers = await Promise.all(
      filteredOrders.map(async (order) => {
        try {
          const userProfile = await getUserProfile(order.userId);
          return {
            ...order,
            userEmail: userProfile?.email || '',
            userDisplayName: userProfile?.displayName || 'Номаълум',
          } as OrderWithUser;
        } catch (error) {
          return {
            ...order,
            userEmail: '',
            userDisplayName: 'Номаълум',
          } as OrderWithUser;
        }
      })
    );
    
    return ordersWithUsers.sort((a, b) => 
      new Date(b.completedAt || b.createdAt).getTime() - new Date(a.completedAt || a.createdAt).getTime()
    );
  } catch (error) {
    console.error('Хатогие дар гирифтани фурушҳо:', error);
    return [];
  }
};

// Ҳисоб кардани статистикаи фуруш
export interface SalesStatistics {
  totalSales: number;
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
}

export const getSalesStatistics = async (sellerId?: string): Promise<SalesStatistics> => {
  if (!realtimeDb || !firebaseReady) {
    return {
      totalSales: 0,
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
    };
  }

  try {
    const orders = sellerId ? await getSellerOrders(sellerId) : await getAllCompletedOrders();
    
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, order) => {
      const amount = typeof order.finalAmount === 'number' ? order.finalAmount : Number(order.finalAmount || 0);
      return sum + amount;
    }, 0);
    // Дар структураи нав, ҳар як Order танҳо як китоб дорад
    const totalSales = orders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      totalSales,
      totalRevenue: Number(totalRevenue),
      totalOrders,
      averageOrderValue: Number(averageOrderValue),
    };
  } catch (error) {
    console.error('Хатогие дар ҳисоб кардани статистика:', error);
    return {
      totalSales: 0,
      totalRevenue: 0,
      totalOrders: 0,
      averageOrderValue: 0,
    };
  }
};

