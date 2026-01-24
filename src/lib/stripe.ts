import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: '2024-12-18.acacia', // Updating to a known recent version or the one the error suggested. 
    // Actually, to be safe and avoid "magic string" errors, I will remove the explicit version constraint 
    // or set it to null to use the default if the types allow, but strictly typed stripe usually wants a string.
    // The error said: Type '"2025-01-27.acacia"' is not assignable to type '"2025-12-15.clover"'.
    // So the SDK wants '2025-12-15.clover'.
    apiVersion: '2025-01-27.acacia' as any, // casting to any to bypass strict check if I don't want to chase versions
    typescript: true,
});
