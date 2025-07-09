import { serve } from 'inngest/next';
import { inngest, syncClerkUserFunction, deleteClerkUserFunction, orderPlacedFunction, userUpdatedFunction } from '@/lib/inngest';

// Export the Inngest handler to handle events
export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [
    syncClerkUserFunction,
    deleteClerkUserFunction,
    orderPlacedFunction,
    userUpdatedFunction
  ],
}); 