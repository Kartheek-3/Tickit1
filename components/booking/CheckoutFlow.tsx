import React, { useState } from 'react';
import Button from '../ui/Button';
import { useNavigation } from '../../context/NavigationContext';
import { Page, Booking } from '../../types';
import { useData } from '../../context/DataContext';
import Spinner from '../ui/Spinner';

// --- MOCK API SIMULATION ---
// In a real app, these would be calls to your backend server to interact with a payment provider.

/**
 * A mock function to simulate a backend API call to create a payment intent.
 * @param {number} amount - The amount to charge.
 * @returns {Promise<{clientSecret: string}>} A promise that resolves with a mock client secret.
 */
const createPaymentIntent = async (amount: number): Promise<{ clientSecret: string }> => {
    console.log(`Simulating creating a payment intent for amount: ₹${amount}`);
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    // In a real app, your server would create a PaymentIntent with a provider like Stripe
    // and return its client secret to the frontend.
    return {
        clientSecret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2)}`,
    };
};

/**
 * A mock function to simulate confirming a card payment with a payment provider's SDK (like Stripe.js).
 * @param {object} params - The payment confirmation details.
 * @returns {Promise<{paymentIntent?: {status: string}; error?: {message: string}}>} A promise that resolves with the payment result.
 */
const confirmCardPayment = async ({ clientSecret, cardDetails }: { clientSecret: string; cardDetails: any }): Promise<{ paymentIntent?: { status: 'succeeded' }; error?: { message: string } }> => {
    console.log(`Simulating confirming card payment with client secret: ${clientSecret}`);
    // Simulate network delay for the payment provider's API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate card decline for a specific CVV for demonstration purposes
    if (cardDetails.cvv === '123') {
        return {
            error: { message: 'Your card was declined. Please try a different card.' }
        };
    }
    
    // Default success case
    return {
        paymentIntent: { status: 'succeeded' }
    };
};


// --- SVG Icons for Payment UI ---
const CreditCardIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
);

const NetBankingIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
    </svg>
);

const WalletIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" strokeWidth="2" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25V12z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25h.008v.008H12V8.25z" />
    </svg>
);

const UpiIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24" strokeWidth="2" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round">
       <path d="M18 5h-11h3a4 4 0 0 1 0 8h-3l6 6" />
       <path d="M7 9h11" />
    </svg>
);

interface PaymentFormProps {
    cardDetails: { number: string; expiry: string; cvv: string; name: string };
    setCardDetails: React.Dispatch<React.SetStateAction<{ number: string; expiry: string; cvv: string; name: string }>>;
    handlePayment: (e: React.FormEvent) => void;
    isLoading: boolean;
    loadingMessage: string;
    amount: number;
}

const PaymentForm: React.FC<PaymentFormProps> = ({ cardDetails, setCardDetails, handlePayment, isLoading, loadingMessage, amount }) => {
    const inputStyle = "w-full bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";

    const handleCardChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let { name, value } = e.target;
        let formattedValue = value;

        if (name === 'number') {
            formattedValue = value.replace(/\D/g, '').replace(/(\d{4})(?=\d)/g, '$1 ').trim();
            if (formattedValue.length > 19) formattedValue = formattedValue.slice(0, 19);
        } else if (name === 'expiry') {
            formattedValue = value.replace(/\D/g, '').replace(/(\d{2})(?=\d)/g, '$1/').trim();
            if (formattedValue.length > 5) formattedValue = formattedValue.slice(0, 5);
        } else if (name === 'cvv') {
            formattedValue = value.replace(/\D/g, '');
            if (formattedValue.length > 4) formattedValue = formattedValue.slice(0, 4);
        }

        setCardDetails(prev => ({ ...prev, [name]: formattedValue }));
    };

    return (
        <form onSubmit={handlePayment} className="space-y-4">
            <input
                type="text"
                name="number"
                placeholder="Card Number"
                value={cardDetails.number}
                onChange={handleCardChange}
                className={inputStyle}
                required
                inputMode="numeric"
            />
            <input
                type="text"
                name="name"
                placeholder="Name on Card"
                value={cardDetails.name}
                onChange={handleCardChange}
                className={inputStyle}
                required
            />
            <div className="flex gap-4">
                <input
                    type="text"
                    name="expiry"
                    placeholder="Expiry (MM/YY)"
                    value={cardDetails.expiry}
                    onChange={handleCardChange}
                    className={inputStyle}
                    required
                    inputMode="numeric"
                />
                <input
                    type="text"
                    name="cvv"
                    placeholder="CVV"
                    value={cardDetails.cvv}
                    onChange={handleCardChange}
                    className={inputStyle}
                    required
                    inputMode="numeric"
                />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                    <div className="flex items-center justify-center">
                        <Spinner size="sm" />
                        <span className="ml-2">{loadingMessage || `Paying ₹${amount.toFixed(2)}`}</span>
                    </div>
                ) : `Pay ₹${amount.toFixed(2)}`}
            </Button>
        </form>
    );
};


// --- Component Props ---
interface CheckoutFlowProps {
    item: {
        title: string;
        details: string[];
    };
    amount: number;
    onBack: () => void;
    bookingType: 'movie' | 'event' | 'dining';
    bookingData?: Omit<Booking, 'id'>;
}

const CheckoutFlow: React.FC<CheckoutFlowProps> = ({ item, amount, onBack, bookingType, bookingData }) => {
    const { addBooking } = useData();
    const { setPage } = useNavigation();
    const [step, setStep] = useState(1);
    const [paymentMethod, setPaymentMethod] = useState('card');
    const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
    const [upiId, setUpiId] = useState('');
    const [selectedBank, setSelectedBank] = useState('');
    const [selectedWallet, setSelectedWallet] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [loadingMessage, setLoadingMessage] = useState('');
    const [error, setError] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);

    const handlePayment = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        // Basic form validation before proceeding
        if (paymentMethod === 'card') {
            if (cardDetails.number.replace(/\s/g, '').length < 16) {
                setError('Please enter a valid 16-digit card number.');
                setIsLoading(false);
                return;
            }
            if (!/^\d{2}\/\d{2}$/.test(cardDetails.expiry)) {
                setError('Please enter a valid expiry date (MM/YY).');
                setIsLoading(false);
                return;
            }
        } else if (paymentMethod === 'upi') {
            if (!/^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(upiId)) {
                setError('Please enter a valid UPI ID (e.g., yourname@bank).');
                setIsLoading(false);
                return;
            }
        } else if (paymentMethod === 'netbanking' && !selectedBank) {
            setError('Please select a bank.');
            setIsLoading(false);
            return;
        } else if (paymentMethod === 'wallet' && !selectedWallet) {
            setError('Please select a wallet.');
            setIsLoading(false);
            return;
        }

        try {
            if (paymentMethod === 'card') {
                // --- Real-world card payment simulation ---
                setLoadingMessage('Initializing secure payment...');
                const paymentIntentResponse = await createPaymentIntent(amount);
                
                setLoadingMessage('Confirming payment details...');
                const confirmationResult = await confirmCardPayment({
                    clientSecret: paymentIntentResponse.clientSecret,
                    cardDetails: cardDetails,
                });
                
                if (confirmationResult.error) {
                    throw new Error(confirmationResult.error.message);
                }

                if (confirmationResult.paymentIntent?.status !== 'succeeded') {
                    throw new Error('Payment was not successful. Please try again.');
                }
            } else {
                // --- Simplified simulation for other payment methods ---
                setLoadingMessage('Processing your payment...');
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
            
            // --- If payment is successful, create the booking ---
            setLoadingMessage('Finalizing your booking...');
            if (bookingData) {
                await addBooking(bookingData);
                setIsSuccess(true);
                setStep(3);
            } else {
                throw new Error('Booking data is missing. Cannot proceed.');
            }

        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred during payment.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    };

    const paymentMethods = [
        { id: 'card', name: 'Credit/Debit Card', icon: <CreditCardIcon /> },
        { id: 'netbanking', name: 'Net Banking', icon: <NetBankingIcon /> },
        { id: 'wallet', name: 'Wallet', icon: <WalletIcon /> },
        { id: 'upi', name: 'UPI', icon: <UpiIcon /> },
    ];

    const renderStepContent = () => {
        switch(step) {
            case 1: // Summary
                return (
                    <div>
                        <Button onClick={() => setStep(2)} className="w-full">Proceed to Payment</Button>
                    </div>
                );
            case 2: // Payment
                return (
                    <div className="mt-6">
                        <div className="flex bg-gray-200 dark:bg-brand-dark rounded-lg p-1">
                            {paymentMethods.map(method => (
                                <button
                                    key={method.id}
                                    onClick={() => setPaymentMethod(method.id)}
                                    className={`flex-1 p-3 rounded-md transition-colors text-sm font-semibold flex items-center justify-center gap-2 ${
                                        paymentMethod === method.id ? 'bg-white dark:bg-brand-gray shadow' : 'text-gray-600 dark:text-gray-400'
                                    }`}
                                >
                                    {method.icon}
                                    <span className="hidden sm:inline">{method.name}</span>
                                </button>
                            ))}
                        </div>
                        <div className="mt-6">
                            {error && <p className="text-red-500 text-center mb-4">{error}</p>}
                            {paymentMethod === 'card' && (
                                <PaymentForm 
                                    cardDetails={cardDetails}
                                    setCardDetails={setCardDetails}
                                    handlePayment={handlePayment}
                                    isLoading={isLoading}
                                    loadingMessage={loadingMessage}
                                    amount={amount}
                                />
                            )}
                            {paymentMethod === 'netbanking' && (
                                <form onSubmit={handlePayment} className="space-y-4">
                                    <h3 className="font-semibold text-lg text-center">Select Your Bank</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        {['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra Bank', 'Punjab National Bank'].map(bank => (
                                            <button 
                                                type="button" 
                                                key={bank} 
                                                onClick={() => setSelectedBank(bank)}
                                                className={`p-4 rounded-lg border text-center font-semibold transition-colors ${
                                                    selectedBank === bank
                                                        ? 'bg-brand-red text-white border-brand-red'
                                                        : 'bg-gray-100 dark:bg-brand-dark border-gray-300 dark:border-gray-700 hover:border-brand-red'
                                                }`}>
                                                {bank}
                                            </button>
                                        ))}
                                    </div>
                                    <Button type="submit" className="w-full" disabled={isLoading}>
                                        {isLoading ? <div className="flex items-center justify-center"><Spinner size="sm" /><span className="ml-2">{loadingMessage}</span></div> : `Pay ₹${amount.toFixed(2)}`}
                                    </Button>
                                </form>
                            )}
                             {paymentMethod === 'wallet' && (
                                <form onSubmit={handlePayment} className="space-y-4">
                                    <h3 className="font-semibold text-lg text-center">Select Your Wallet</h3>
                                    <div className="grid grid-cols-3 gap-4">
                                        {['Paytm', 'PhonePe', 'Amazon Pay', 'Google Pay', 'Mobikwik'].map(wallet => (
                                            <button 
                                                type="button" 
                                                key={wallet} 
                                                onClick={() => setSelectedWallet(wallet)}
                                                className={`p-4 rounded-lg border text-center font-semibold transition-colors ${
                                                    selectedWallet === wallet
                                                        ? 'bg-brand-red text-white border-brand-red'
                                                        : 'bg-gray-100 dark:bg-brand-dark border-gray-300 dark:border-gray-700 hover:border-brand-red'
                                                }`}>
                                                {wallet}
                                            </button>
                                        ))}
                                    </div>
                                    <Button type="submit" className="w-full" disabled={isLoading}>
                                        {isLoading ? <div className="flex items-center justify-center"><Spinner size="sm" /><span className="ml-2">{loadingMessage}</span></div> : `Pay ₹${amount.toFixed(2)}`}
                                    </Button>
                                </form>
                            )}
                            {paymentMethod === 'upi' && (
                                <form onSubmit={handlePayment} className="space-y-4">
                                    <h3 className="font-semibold text-lg text-center">Enter your UPI ID</h3>
                                    <input
                                        type="text"
                                        name="upiId"
                                        placeholder="yourname@bank"
                                        value={upiId}
                                        onChange={(e) => setUpiId(e.target.value)}
                                        className="w-full bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red text-center"
                                        required
                                    />
                                    <Button type="submit" className="w-full" disabled={isLoading}>
                                        {isLoading ? <div className="flex items-center justify-center"><Spinner size="sm" /><span className="ml-2">{loadingMessage}</span></div> : `Verify & Pay ₹${amount.toFixed(2)}`}
                                    </Button>
                                </form>
                            )}
                        </div>
                    </div>
                );
            case 3: // Confirmation
                return (
                    <div className="text-center p-8 bg-green-50 dark:bg-green-900/40 rounded-lg border border-green-200 dark:border-green-700">
                        <svg className="w-16 h-16 text-green-500 mx-auto mb-4" fill="none" viewBox="0 0 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h3 className="text-2xl font-bold text-green-800 dark:text-green-300">Booking Confirmed!</h3>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">Your tickets for {item.title} have been booked. A confirmation has been sent to your email.</p>
                        <div className="mt-6 flex justify-center gap-4">
                            <Button variant="secondary" onClick={() => setPage('home')}>Go to Home</Button>
                            <Button onClick={() => setPage('profile')}>View Bookings</Button>
                        </div>
                    </div>
                );
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            {!isSuccess && <button onClick={onBack} className="text-brand-red mb-4">&larr; Back</button>}
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Left side: Summary */}
                <div className="md:col-span-1">
                    <h2 className="text-3xl font-bold mb-4">Summary</h2>
                    <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg space-y-4">
                        <h3 className="text-2xl font-bold">{item.title}</h3>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-1 text-gray-600 dark:text-gray-400">
                            {item.details.map((detail, i) => <p key={i}>{detail}</p>)}
                        </div>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex justify-between items-center text-xl">
                            <span className="font-bold">Total:</span>
                            <span className="font-bold text-brand-red">₹{amount.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Right side: Steps */}
                <div className="md:col-span-2">
                    {!isSuccess && (
                        <ol className="flex items-center w-full text-sm font-medium text-center text-gray-500 dark:text-gray-400 sm:text-base mb-8">
                            <li className={`flex md:w-full items-center ${step >= 1 ? 'text-brand-red dark:text-brand-red' : ''} sm:after:content-[''] after:w-full after:h-1 after:border-b after:border-gray-200 dark:after:border-gray-700 after:border-1 after:hidden sm:after:inline-block after:mx-6 xl:after:mx-10`}>
                                <span className="flex items-center after:content-['/'] sm:after:hidden after:mx-2 after:text-gray-200 dark:after:text-gray-500">
                                    {step > 1 ? <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/></svg> : <span className="mr-2">{step === 1 ? '1' : ''}</span>}
                                    Summary
                                </span>
                            </li>
                            <li className={`flex md:w-full items-center ${step >= 2 ? 'text-brand-red dark:text-brand-red' : ''} after:content-[''] after:w-full after:h-1 after:border-b after:border-gray-200 dark:after:border-gray-700 after:border-1 after:hidden sm:after:inline-block after:mx-6 xl:after:mx-10`}>
                                <span className="flex items-center after:content-['/'] sm:after:hidden after:mx-2 after:text-gray-200 dark:after:text-gray-500">
                                     {step > 2 ? <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-2.5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20"><path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5Zm3.707 8.207-4 4a1 1 0 0 1-1.414 0l-2-2a1 1 0 0 1 1.414-1.414L9 10.586l3.293-3.293a1 1 0 0 1 1.414 1.414Z"/></svg> : <span className="mr-2">2</span>}
                                    Payment
                                </span>
                            </li>
                            <li className={`flex items-center ${step === 3 ? 'text-brand-red dark:text-brand-red' : ''}`}>
                                <span className="mr-2">3</span>
                                Confirmation
                            </li>
                        </ol>
                    )}
                    
                    {renderStepContent()}
                </div>
            </div>
        </div>
    );
};

export default CheckoutFlow;