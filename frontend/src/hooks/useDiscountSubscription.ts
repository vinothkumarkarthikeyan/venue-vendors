import { useEffect, useState } from 'react';
import { createClient } from 'graphql-ws';
import { Venue } from '../types';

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

export function useDiscountSubscription(venues?: Venue[]): UseDiscountSubscription {
  const [notification, setNotification] = useState<DiscountNotification | null>(null);
  const [userDismissed, setUserDismissed] = useState(false);

  useEffect(() => {
    if (venues && venues.length > 0 && !notification && !userDismissed) {
      const activeSale = venues.filter(v => v.discountPercent > 0).sort((a, b) => b.discountPercent - a.discountPercent)[0];
      if (activeSale) {
        setNotification({ venueId: activeSale.id, venueName: activeSale.name, discountPercent: activeSale.discountPercent });
      }
    }
  }, [venues, notification, userDismissed]);

  useEffect(() => {
    const client = createClient({ url: WS_URL });

    const unsub = client.subscribe(
      { query: SUBSCRIPTION },
      {
        next: ({ data }: any) => {
          if (data?.venueOnSale) {
            if (data.venueOnSale.discountPercent === 0) {
              setNotification(null);
            } else {
              setNotification(data.venueOnSale);
              setUserDismissed(false);
            }
          }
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

  return { 
    notification, 
    dismiss: () => {
      setNotification(null);
      setUserDismissed(true);
    } 
  };
}
