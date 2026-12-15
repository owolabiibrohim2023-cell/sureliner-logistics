export interface FaqItem {
  question: string;
  answer: string;
}

export const faqs: FaqItem[] = [
  {
    question: 'What services does Sureliner Logistics offer?',
    answer:
      'Sureliner Logistics offers international shipping for export and import, express and cargo delivery, secure shipment handling and doorstep delivery, subject to service availability.',
  },
  {
    question: 'How do I book a shipment?',
    answer:
      'Complete the online shipment booking form, provide the sender and receiver details, enter your package information, review your booking and proceed to payment.',
  },
  {
    question: 'When will I receive my tracking number?',
    answer:
      'Your tracking number will be issued after your payment has been successfully confirmed and your shipment has been processed. We will send it to your registered email address.',
  },
  {
    question: 'Can I track my shipment immediately after payment?',
    answer:
      'Payment confirmation is the first step. Tracking information becomes available once your shipment has been processed and an actual carrier tracking number has been assigned. Live tracking updates depend on the carrier registering and scanning your shipment.',
  },
  {
    question: 'What happens if I make payment but do not receive my tracking number?',
    answer:
      'Contact Sureliner Logistics with your booking reference and payment confirmation. Our team will verify your transaction and provide an update.',
  },
  {
    question: 'Can I track my shipment through the Sureliner website?',
    answer:
      'Yes. Once your tracking information has been issued, use our tracking portal to access the selected carrier\'s official tracking service.',
  },
  {
    question: 'Which shipping companies can I use to track my shipment?',
    answer:
      'Our tracking portal supports access to the official tracking pages of multiple international, postal and regional carriers, including DHL, FedEx, UPS, Aramex and others.',
  },
  {
    question: 'Which payment methods are accepted?',
    answer:
      'Online payments are processed through Paystack, subject to the payment methods enabled by Sureliner Logistics.',
  },
  {
    question: 'Does successful payment mean my shipment has been dispatched?',
    answer:
      'No. Successful payment confirms your transaction. Shipment processing, carrier handover and dispatch are separate stages.',
  },
  {
    question: 'Why is my tracking information not showing updates?',
    answer:
      'Tracking updates depend on the selected carrier receiving and scanning your parcel. Some tracking information may take time to appear after shipment registration.',
  },
  {
    question: 'Can I receive my tracking number through email?',
    answer:
      'Yes. Your tracking details will be sent to the email address provided during booking once your tracking information has been issued.',
  },
  {
    question: 'What should I do if my payment is successful but my booking still shows unpaid?',
    answer:
      'Contact customer support with your payment reference and booking reference so that the transaction can be investigated.',
  },
  {
    question: 'How can I contact Sureliner Logistics?',
    answer:
      'Contact our team using the published phone number, email address or business contact information on our website.',
  },
];
