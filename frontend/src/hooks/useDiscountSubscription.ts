import { useEffect, useState } from 'react';
import { createClient } from 'graphql-ws';

interface DiscountNotification {
  venueId: number;
  venueName: string;
  discountPercent: number;
}

const WS_URL = (
  process.env.REACT_APP_ADMIN_API_URL || 'http://localhost:5000/graphql'
).replace(/^http/, 'ws');

const SUBSCRIPTION = `
  subscription {
    venueOnSale {
      venueId
      venueName
      discountPercent
    }
  }
`;

interface UseDiscountSubscription {
  notification: DiscountNotification | null;
  dismiss: () => void;
}

export function useDiscountSubscription(): UseDiscountSubscription {
  const [notification, setNotification] = useState<DiscountNotification | null>(null);

  useEffect(() => {
    const client = createClient({ url: WS_URL });

    const unsub = client.subscribe(
      { query: SUBSCRIPTION },
      {
        next: ({ data }: any) => {
          if (data?.venueOnSale) setNotification(data.venueOnSale);
        },
        error: () => {},
        complete: () => {},
      }
    );

    return () => {
      unsub();
      client.dispose();
    };
  }, []);

  return { notification, dismiss: () => setNotification(null) };
}
