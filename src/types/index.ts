// Common types shared across the frontend

export interface ApiResponse<T = unknown> {
    success: boolean;
    message: string;
    data: T | null;
    errors: string[] | null;
}

export interface PaginatedData<T> {
    total: number;
    page: number;
    pages: number;
    [key: string]: T[] | number;
}

export interface User {
    _id: string;
    name: string;
    email: string;
    phone: string;
    role: 'tenant_admin' | 'tenant_manager' | 'tenant_staff';
    tenantId?: string;
    superAdmin: boolean;
    plan?: Plan;
    isActive: boolean;
    createdAt: string;
}

export interface Plan {
    _id: string;
    name: string;
    slug: string;
    description: string;
    priceMonthly: number;
    priceYearly: number;
    trialDays: number;
    limits: {
        maxUsers: number;
        maxProducts: number;
        maxOrdersPerMonth: number;
    };
    features: Record<string, boolean>;
    isPopular: boolean;
    isActive: boolean;
}

export interface Tenant {
    _id: string;
    businessName: string;
    ownerName: string;
    email: string;
    phone: string;
    planId: Plan | string;
    planSlug: string;
    subscriptionStatus: 'trial' | 'active' | 'past_due' | 'cancelled' | 'suspended' | 'expired';
    trialStartedAt?: string;
    trialEndsAt?: string;
    paymentMethodSaved: boolean;
    authChargePaymentId?: string;
    authChargeRefunded?: boolean;
    currentPeriodStart?: string;
    currentPeriodEnd?: string;
    razorpaySubscriptionId?: string;
    lastPaymentAt?: string;
    lastPaymentAmount?: number;
    accessUntil?: string;
    cancellationDate?: string;
    isActive: boolean;
    isSuspended?: boolean;
    suspendedReason?: string;
}


export interface Product {
    _id: string;
    name: string;
    sku: string;
    hsnCode: string;
    category: string;
    costPrice: number;
    sellingPrice: number;
    gstPercent: number;
    unit: string;
    barcode: string;
    reorderPoint: number;
    currentStock: number;
    supplierId: Supplier | string | null;
    isBundle: boolean;
    bundleItems: { productId: string; quantity: number }[];
    isActive: boolean;
    createdAt: string;
}

export interface Supplier {
    _id: string;
    name: string;
    phone: string;
    email: string;
    gstin: string;
    address: string;
    contactPerson: string;
    isActive: boolean;
}

export interface Address {
    line1: string;
    line2: string;
    city: string;
    state: string;
    pincode: string;
}

export interface Customer {
    _id: string;
    name: string;
    phone: string;
    email: string;
    gstin: string;
    businessName: string;
    billingAddress: Address;
    shippingAddress: Address;
    type: 'B2B' | 'B2C';
    creditLimit: number;
    outstandingBalance: number;
    stateCode: string;
    isActive: boolean;
    createdAt: string;
}

export interface OrderItem {
    productId: string;
    name: string;
    sku: string;
    hsnCode: string;
    quantity: number;
    unitPrice: number;
    discount: number;
    taxableAmount: number;
    gstPercent: number;
    cgst: number;
    sgst: number;
    igst: number;
    total: number;
}

export interface Order {
    _id: string;
    orderNumber: string;
    invoiceNumber: string;
    customerId: Customer | string;
    items: OrderItem[];
    subtotal: number;
    discountTotal: number;
    taxableAmount: number;
    cgstTotal: number;
    sgstTotal: number;
    igstTotal: number;
    totalAmount: number;
    paidAmount: number;
    balanceDue: number;
    status: 'Draft' | 'Confirmed' | 'Packed' | 'Shipped' | 'Delivered' | 'Cancelled';
    type: 'Draft' | 'Proforma' | 'Invoice';
    paymentStatus: 'Unpaid' | 'Partial' | 'Paid';
    isInterstate: boolean;
    isRecurring: boolean;
    recurringSchedule: { frequency: string | null; nextDate: string | null; endDate: string | null };
    notes: string;
    shippingDetails: { shipmentId: string; awbNumber: string; courierName: string; trackingUrl: string };
    createdBy: User | string;
    createdAt: string;
}

export interface Payment {
    _id: string;
    orderId: Order | string;
    customerId: Customer | string;
    amount: number;
    method: 'Cash' | 'UPI' | 'Razorpay' | 'BankTransfer';
    referenceNumber: string;
    date: string;
    notes: string;
    createdBy: User | string;
}

export interface Expense {
    _id: string;
    amount: number;
    category: 'rent' | 'utilities' | 'salary' | 'logistics' | 'other';
    date: string;
    gstAmount: number;
    notes: string;
    userId: User | string;
}

export interface Notification {
    _id: string;
    type: string;
    title: string;
    message: string;
    isRead: boolean;
    data: Record<string, unknown>;
    createdAt: string;
}

export interface PurchaseOrder {
    _id: string;
    poNumber: string;
    supplierId: Supplier | string;
    items: { productId: string; productName: string; quantity: number; unitPrice: number; total: number }[];
    status: 'Draft' | 'Sent' | 'Received' | 'Cancelled';
    totalAmount: number;
    notes: string;
    createdAt: string;
}

export interface ReturnDoc {
    _id: string;
    orderId: Order | string;
    customerId: Customer | string;
    returnNumber: string;
    creditNoteNumber: string;
    items: { productId: string; name: string; quantity: number; unitPrice: number; total: number }[];
    reason: string;
    refundAmount: number;
    refundMethod: string;
    status: string;
    date: string;
}

export interface CompanySettings {
    _id: string;
    companyName: string;
    gstin: string;
    logo: string;
    address: Address;
    stateCode: string;
    upiId: string;
    bankName: string;
    accountNumber: string;
    ifsc: string;
    termsAndConditions: string;
    phone: string;
    email: string;
    website: string;
}

export interface DashboardKpis {
    todayRevenue: number;
    monthOrders: number;
    pendingPayments: number;
    lowStockCount: number;
    monthExpenses: number;
}
