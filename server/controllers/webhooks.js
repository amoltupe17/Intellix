import Stripe from "stripe";
import Transaction from "../models/Transaction.js";
import User from "../models/User.js";

export const stripeWebhooks = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const sig = req.headers["stripe-signature"];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (error) {
        console.error("Webhook signature verification failed:", error.message);
        return res.status(400).send(`Webhook Error: ${error.message}`);
    }
      // Log the event type for debugging
    console.log("Event type received:", event.type);

    try {
        switch (event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;
                console.log("Payment Intent:", paymentIntent);

                // Fetch the session linked to this payment intent
                const sessionList = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                });

                const session = sessionList.data[0];
                if (!session) {
                    console.warn("No checkout session found for this payment intent");
                    break;
                }

                console.log("Checkout Session linked to Payment Intent:", session);

                const { transactionId, appId } = session.metadata;

                if (appId !== "AICLONE") {
                    console.warn("Invalid appId in session metadata:", appId);
                    break;
                }

                const transaction = await Transaction.findOne({ _id: transactionId, isPaid: false });
                if (!transaction) {
                    console.warn("Transaction not found or already paid:", transactionId);
                    break;
                }

                const user = await User.findById(transaction.userId);
                if (!user) {
                    console.warn("User not found for transaction:", transaction.userId);
                    break;
                }

                // Update user credits and mark transaction as paid atomically
                user.credits += transaction.credits;
                await user.save();

                transaction.isPaid = true;
                await transaction.save();
                break;
            }

            case "checkout.session.completed": {
                const session = event.data.object;
                console.log("Session:", session);

                const { transactionId, appId } = session.metadata;

                if (appId !== "AICLONE") {
                    console.warn("Ignored event: Invalid appId", appId);
                    break;
                }

                const transaction = await Transaction.findOne({ _id: transactionId, isPaid: false });
                if (!transaction) {
                    console.warn("Transaction not found or already paid:", transactionId);
                    break;
                }

                const user = await User.findById(transaction.userId);
                if (!user) {
                    console.warn("User not found for transaction:", transaction.userId);
                    break;
                }

                // Update credits and mark transaction as paid
                user.credits += transaction.credits;
                await user.save();

                transaction.isPaid = true;
                await transaction.save();
                break;
            }

            default:
                console.log("Unhandled event type:", event.type);
                break;
        }

        res.json({ received: true });
    } catch (error) {
        console.error("Webhook processing error:", error);
        res.status(500).send("Internal Server Error");
    }
};