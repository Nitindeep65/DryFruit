/**
 * Courier Integration Service
 * 
 * This service provides a unified interface for integrating with courier partners
 * like Shiprocket, Delhivery, Blue Dart, etc.
 * 
 * Currently returns mock data, but can be easily extended to integrate with real APIs.
 */

export interface CourierPartner {
  id: string;
  name: string;
  trackingUrlTemplate: string; // e.g., "https://shiprocket.co/tracking/{trackingNumber}"
  apiEndpoint?: string;
  apiKey?: string;
}

export interface ShipmentRequest {
  orderId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    weight: number; // in grams
    price: number;  // in paise
  }>;
  totalWeight: number; // in grams
  totalValue: number;  // in paise
  paymentMode: 'prepaid' | 'cod';
}

export interface TrackingEvent {
  status: string;
  location: string;
  timestamp: string;
  description: string;
}

export interface ShipmentResponse {
  success: boolean;
  trackingNumber?: string;
  courierPartner?: string;
  trackingUrl?: string;
  estimatedDelivery?: string;
  error?: string;
}

export interface TrackingResponse {
  success: boolean;
  trackingNumber?: string;
  currentStatus?: string;
  estimatedDelivery?: string;
  events?: TrackingEvent[];
  error?: string;
}

// Supported courier partners
const COURIER_PARTNERS: Record<string, CourierPartner> = {
  shiprocket: {
    id: 'shiprocket',
    name: 'Shiprocket',
    trackingUrlTemplate: 'https://shiprocket.co/tracking/{trackingNumber}',
    apiEndpoint: 'https://apiv2.shiprocket.in/v1/external',
  },
  delhivery: {
    id: 'delhivery',
    name: 'Delhivery',
    trackingUrlTemplate: 'https://www.delhivery.com/track/package/{trackingNumber}',
    apiEndpoint: 'https://track.delhivery.com/api',
  },
  bluedart: {
    id: 'bluedart',
    name: 'Blue Dart',
    trackingUrlTemplate: 'https://www.bluedart.com/web/guest/trackdartresult?trackFor={trackingNumber}',
  },
  dtdc: {
    id: 'dtdc',
    name: 'DTDC',
    trackingUrlTemplate: 'https://www.dtdc.in/tracking/tracking_results/{trackingNumber}',
  },
};

/**
 * Create a shipment with the preferred courier partner
 */
export async function createShipment(request: ShipmentRequest): Promise<ShipmentResponse> {
  try {
    // For now, return mock data
    // In production, this would call the actual courier API
    
    const courierPartner = selectBestCourier(request);
    const mockTrackingNumber = generateMockTrackingNumber(courierPartner.id);
    const trackingUrl = courierPartner.trackingUrlTemplate.replace('{trackingNumber}', mockTrackingNumber);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock estimated delivery (3-5 business days)
    const estimatedDelivery = new Date();
    estimatedDelivery.setDate(estimatedDelivery.getDate() + Math.floor(Math.random() * 3) + 3);
    
    return {
      success: true,
      trackingNumber: mockTrackingNumber,
      courierPartner: courierPartner.name,
      trackingUrl,
      estimatedDelivery: estimatedDelivery.toISOString(),
    };
  } catch (error) {
    console.error('[Courier] Create shipment error:', error);
    return {
      success: false,
      error: 'Failed to create shipment',
    };
  }
}

/**
 * Track a shipment by tracking number
 */
export async function trackShipment(trackingNumber: string, courierPartnerId?: string): Promise<TrackingResponse> {
  try {
    // For now, return mock tracking data
    // In production, this would call the actual courier tracking API
    
    const mockEvents: TrackingEvent[] = [
      {
        status: 'picked_up',
        location: 'Mumbai, Maharashtra',
        timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Package picked up from seller',
      },
      {
        status: 'in_transit',
        location: 'Delhi Hub',
        timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        description: 'Package in transit to destination city',
      },
      {
        status: 'out_for_delivery',
        location: 'Local Delivery Hub',
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        description: 'Out for delivery',
      },
    ];
    
    return {
      success: true,
      trackingNumber,
      currentStatus: 'out_for_delivery',
      estimatedDelivery: new Date(Date.now() + 6 * 60 * 60 * 1000).toISOString(),
      events: mockEvents,
    };
  } catch (error) {
    console.error('[Courier] Track shipment error:', error);
    return {
      success: false,
      error: 'Failed to track shipment',
    };
  }
}

/**
 * Select the best courier partner based on delivery location and other factors
 */
function selectBestCourier(request: ShipmentRequest): CourierPartner {
  // Simple logic for now - in production, this would consider:
  // - Delivery location serviceability
  // - Cost optimization
  // - Delivery speed requirements
  // - Package weight/dimensions
  
  const { pincode } = request.shippingAddress;
  
  // Metro cities - prefer Shiprocket
  const metroPincodes = ['110001', '400001', '560001', '600001', '700001', '500001'];
  if (metroPincodes.some(metro => pincode.startsWith(metro.slice(0, 3)))) {
    return COURIER_PARTNERS.shiprocket;
  }
  
  // Tier 2 cities - prefer Delhivery
  return COURIER_PARTNERS.delhivery;
}

/**
 * Generate a mock tracking number for testing
 */
function generateMockTrackingNumber(courierPartnerId: string): string {
  const prefix = courierPartnerId.toUpperCase().slice(0, 3);
  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).slice(-4).toUpperCase();
  return `${prefix}${timestamp}${random}`;
}

/**
 * Update order with courier information
 */
export async function updateOrderWithCourierInfo(
  orderId: number,
  courierInfo: {
    courierPartner: string;
    trackingNumber: string;
    trackingUrl: string;
    estimatedDelivery: string;
  }
) {
  // This would update the order in the database with courier information
  // For now, we'll just log it
  console.log(`[Courier] Order ${orderId} assigned to ${courierInfo.courierPartner}, tracking: ${courierInfo.trackingNumber}`);
  
  // In production, this would call orderPersistence.updateOrder() with the courier info
  // await orderPersistence.updateOrder(orderId, {
  //   courierPartner: courierInfo.courierPartner,
  //   trackingNumber: courierInfo.trackingNumber,
  //   trackingUrl: courierInfo.trackingUrl,
  //   estimatedDelivery: courierInfo.estimatedDelivery,
  // });
}

/**
 * Webhook handler for courier status updates
 */
export async function handleCourierWebhook(
  courierPartnerId: string,
  webhookData: any
): Promise<{ success: boolean; message?: string }> {
  try {
    // Parse webhook data based on courier partner
    switch (courierPartnerId) {
      case 'shiprocket':
        return handleShiprocketWebhook(webhookData);
      case 'delhivery':
        return handleDelhiveryWebhook(webhookData);
      default:
        return { success: false, message: 'Unknown courier partner' };
    }
  } catch (error) {
    console.error('[Courier] Webhook error:', error);
    return { success: false, message: 'Webhook processing failed' };
  }
}

function handleShiprocketWebhook(data: any) {
  // Parse Shiprocket webhook format
  console.log('[Courier] Shiprocket webhook:', data);
  return { success: true };
}

function handleDelhiveryWebhook(data: any) {
  // Parse Delhivery webhook format
  console.log('[Courier] Delhivery webhook:', data);
  return { success: true };
}

// Export courier partners for admin configuration
export { COURIER_PARTNERS };