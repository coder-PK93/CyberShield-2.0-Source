import { LearningModule } from '@/src/types/security';

export const LEARNING_MODULES: LearningModule[] = [
  {
    id: 'phishing-awareness',
    slug: 'phishing-awareness',
    title: 'Phishing & Smishing Awareness',
    summary: 'Learn how attackers forge urgent emails and SMS messages to steal banking logins, OTPs, and identity records.',
    threatLevelContext: 'High Prevalence · Primary Credential Theft Vector',
    explanation:
      'Phishing uses deceptive emails, SMS (smishing), or chat messages disguised as trusted banks, courier companies, or government departments. Attackers exploit urgency—claiming an account will be blocked or a tax refund is expiring—to trick victims into clicking lookalike URLs and entering credentials.',
    realisticExample: {
      scenarioTitle: 'Fake Bank KYC Suspension SMS',
      sampleContent:
        'Dear Customer, Your SBI YONO account will be blocked today due to incomplete PAN KYC. Update immediately at http://sbi-kyc-verify.xyz/login or contact support.',
      redFlags: [
        'Generic greeting ("Dear Customer") instead of your registered account name.',
        'Urgent threat of immediate account blocking to bypass critical thinking.',
        'Unencrypted HTTP link on a ".xyz" lookalike domain instead of official sbi.co.in.',
      ],
    },
    warningSigns: [
      'Artificial deadlines ("within 2 hours", "today only") or fear-inducing account suspension threats.',
      'Sender email uses public domains (e.g., bank-support@gmail.com) or subtle misspellings (paypa1.com).',
      'Requests to verify OTPs, ATM PINs, CVVs, or net-banking passwords via an embedded link.',
      'Unexpected attachments (.html, .zip, .apk) claiming to be invoices or courier receipts.',
    ],
    preventionTips: [
      'Never click links inside unexpected banking, utility, or courier messages; open the official app directly.',
      'Inspect the root domain carefully before entering any password.',
      'Enable multi-factor authentication (MFA) using authenticator apps or hardware keys where available.',
      'Keep bank transaction SMS/email alerts active for real-time monitoring.',
    ],
    postIncidentSteps: [
      'Immediately change your banking and email passwords from a clean, trusted device.',
      'Call your bank’s official customer support number (from the back of your debit card) to freeze accounts/cards.',
      'Call 1930 and file a complaint on https://cybercrime.gov.in/ if any money or credentials were compromised.',
      'Save screenshots of the message, sender ID, and URL for evidence.',
    ],
    quiz: [
      {
        id: 'ph-q1',
        question: 'Which domain is genuinely an official Indian government portal?',
        options: [
          'incometax-refund-india.xyz',
          'incometax.gov.in',
          'gov-india-kyc.com',
          'uidai-verify.online',
        ],
        correctIndex: 1,
        explanation: 'Official Indian government websites end in ".gov.in" or ".nic.in" (such as incometax.gov.in).',
      },
      {
        id: 'ph-q2',
        question: 'You receive an SMS warning that your electricity will be cut tonight unless you click a link to pay ₹10. What should you do?',
        options: [
          'Pay ₹10 immediately through the link so power stays on',
          'Call the phone number listed inside the SMS',
          'Ignore the link and check your bill directly in your official utility app or portal',
          'Forward the SMS with your consumer ID to the sender',
        ],
        correctIndex: 2,
        explanation: 'Electricity disconnection threats are classic smishing scams. Always verify bills directly inside official utility apps.',
      },
      {
        id: 'ph-q3',
        question: 'Why do phishing links frequently use URL shorteners or "@" characters?',
        options: [
          'To make the website load faster on slow mobile networks',
          'To conceal the real destination server from the user before clicking',
          'To encrypt the webpage automatically without HTTPS',
          'To comply with banking security rules',
        ],
        correctIndex: 1,
        explanation: 'Shorteners and "@" syntax obscure the true destination domain so users cannot easily spot a fraudulent host.',
      },
      {
        id: 'ph-q4',
        question: 'What is the safest immediate action if you accidentally submitted your net-banking password on a fake site?',
        options: [
          'Wait 24 hours to see if money is deducted',
          'Change your banking password from a clean device, alert your bank via official channels, and call 1930 if funds moved',
          'Reply to the phishing email asking them to delete your data',
          'Clear your browser cookies only',
        ],
        correctIndex: 1,
        explanation: 'Changing passwords immediately on a clean device and alerting your bank prevents attackers from completing unauthorized transfers.',
      },
    ],
  },
  {
    id: 'malicious-applications',
    slug: 'malicious-applications',
    title: 'Malicious Applications & APK Scams',
    summary: 'Understand how sideloaded APKs and abused remote-access tools steal banking credentials and OTPs.',
    threatLevelContext: 'High Risk · Mobile Banking Trojan Vector',
    explanation:
      'Attackers distribute malicious Android installation files (.apk) via WhatsApp, Telegram, or SMS disguised as "Traffic E-Challan", "Bank KYC Update", "Wedding Invite", or "PM-Kisan". Once sideloaded, these apps abuse SMS and Accessibility permissions to intercept OTPs and drain accounts silently.',
    realisticExample: {
      scenarioTitle: 'Fake Traffic E-Challan APK via WhatsApp',
      sampleContent:
        'WhatsApp message from an unknown number: "Notice: Your vehicle has an unpaid E-Challan of ₹2,500. Download E-Challan_Notice.apk (4.2 MB) to view photo proof and pay."',
      redFlags: [
        'Official government notices are never sent as installable .apk files.',
        'Delivered via WhatsApp instead of the official Parivahan / mParivahan app store listing.',
        'Requests SMS and Accessibility permissions upon opening.',
      ],
    },
    warningSigns: [
      'Someone asks you to install an APK file received over WhatsApp, Telegram, or a browser download link.',
      'A simple utility app requests Accessibility Service, Device Admin, or Read SMS permissions.',
      'A "customer care agent" asks you to install AnyDesk, TeamViewer, or QuickSupport.',
      'Cracked or "Mod" APKs promising free premium subscriptions.',
    ],
    preventionTips: [
      'Keep "Install unknown apps" disabled for browsers and messaging apps.',
      'Download apps strictly from Google Play Store or Apple App Store.',
      'Verify developer identity and read permission prompts carefully before tapping Allow.',
      'Never share remote screen-control codes with strangers or unsolicited callers.',
    ],
    postIncidentSteps: [
      'Turn off mobile data/Wi-Fi or switch the phone to Airplane Mode to cut attacker remote access.',
      'Disable Device Admin rights if granted, uninstall the suspicious app, and run a device security scan.',
      'Use another clean device to change banking/UPI passwords and call 1930 / your bank.',
      'Consider a full factory reset (after backing up safe media) if a banking trojan was installed.',
    ],
    quiz: [
      {
        id: 'app-q1',
        question: 'Why is granting "Accessibility Service" permission to an untrusted app particularly dangerous?',
        options: [
          'It increases mobile battery usage slightly',
          'It allows the app to read screen content, capture PINs, and simulate taps across banking apps',
          'It disables Bluetooth automatically',
          'It only changes font sizes',
        ],
        correctIndex: 1,
        explanation: 'Accessibility APIs let malicious apps inspect screen fields and perform automated transactions without user awareness.',
      },
      {
        id: 'app-q2',
        question: 'You receive a file named "SBI_KYC_Update.apk" on WhatsApp. What should you do?',
        options: [
          'Install it and check if it asks for your account number',
          'Delete it immediately — banks never distribute updates as WhatsApp APK files',
          'Forward it to friends to ask if it works',
          'Install it only when connected to Wi-Fi',
        ],
        correctIndex: 1,
        explanation: 'Banks never send APK installers over messaging apps. Sideloaded KYC APKs are a major source of SMS-stealing malware.',
      },
      {
        id: 'app-q3',
        question: 'When is it safe to install AnyDesk or TeamViewer QuickSupport at the request of an incoming caller?',
        options: [
          'When they say they are verifying a bank refund',
          'When they claim your SIM card is expiring',
          'Never — legitimate support agents do not ask for remote screen control over unsolicited calls',
          'Only if you keep your screen brightness low',
        ],
        correctIndex: 2,
        explanation: 'Remote-access apps allow attackers to view OTP notifications and guide or hijack financial transactions.',
      },
      {
        id: 'app-q4',
        question: 'What is a smart first step if you realize a malicious APK has just been installed and is controlling your phone?',
        options: [
          'Enable Airplane Mode to sever network control, revoke permissions/uninstall, and alert your bank from another device',
          'Leave Wi-Fi on and wait for an update',
          'Open your banking app to check the balance on the same compromised phone',
          'Restart only without disconnecting internet',
        ],
        correctIndex: 0,
        explanation: 'Cutting network connectivity stops active remote command channels while you secure accounts from a clean device.',
      },
    ],
  },
  {
    id: 'qr-code-scams',
    slug: 'qr-code-scams',
    title: 'QR-Code Scams (Quishing)',
    summary: 'Discover how tampered payment QR codes and malicious URL QR stickers trick users into paying scammers or visiting phishing sites.',
    threatLevelContext: 'High Prevalence · Financial & Phishing Bridge',
    explanation:
      'QR codes hide their underlying text or URL from human eyes. Fraudsters exploit this in two ways: (1) sending UPI payment QR codes claiming you must scan and enter your UPI PIN to "receive" a refund or marketplace payment, and (2) pasting fake QR stickers over legitimate merchant stands or parking meters ("Quishing").',
    realisticExample: {
      scenarioTitle: 'Online Marketplace "Receive Payment" QR Trap',
      sampleContent:
        'Buyer on a classifieds site sends a QR code: "I am sending ₹12,000 for your sofa. Just scan this QR code in your UPI app and enter your PIN to accept the deposit." Embedded payload: upi://pay?pa=scammer@okaxis&pn=Merchant&am=12000',
      redFlags: [
        'Claim that scanning a QR code + entering a UPI PIN is required to RECEIVE money.',
        'QR payload starts with "upi://pay?" with a pre-filled debit amount ("am=12000").',
        'High-pressure rush from an unverified online buyer.',
      ],
    },
    warningSigns: [
      'Anyone asking you to scan a QR code or enter your UPI PIN to receive a refund, prize, or sale payment.',
      'A printed QR sticker at a shop or parking spot looks newly pasted over another code.',
      'A QR code decodes to a shortened URL (bit.ly), HTTP link, or APK download.',
      'Unexpected payee name shown in the UPI confirmation screen before entering your PIN.',
    ],
    preventionTips: [
      'Golden rule: Scanning a QR and entering a UPI PIN ONLY sends money out—it NEVER receives money.',
      'Always read the decoded URL or merchant payee name before tapping Confirm or Open.',
      'Use a QR scanner that displays the raw plain-text destination without auto-redirecting.',
      'Inspect physical QR standees for overlapping tampered stickers.',
    ],
    postIncidentSteps: [
      'If money was debited via a fraudulent QR scan, immediately note the UPI Transaction ID / UTR.',
      'Call 1930 and report on https://cybercrime.gov.in/ immediately.',
      'Raise a dispute inside your UPI app and notify your bank.',
      'Warn the merchant if a physical store QR sticker appeared tampered.',
    ],
    quiz: [
      {
        id: 'qr-q1',
        question: 'When using UPI in India, do you ever need to scan a QR code and enter your UPI PIN to RECEIVE money?',
        options: [
          'Yes, for amounts above ₹5,000',
          'Yes, when receiving money from a business account',
          'No — scanning a QR and entering a UPI PIN ALWAYS sends money out of your account',
          'Only for international transfers',
        ],
        correctIndex: 2,
        explanation: 'Entering your UPI PIN after scanning a QR code authorizes an outgoing debit, never an incoming credit.',
      },
      {
        id: 'qr-q2',
        question: 'What is "Quishing"?',
        options: [
          'Encrypting a Wi-Fi password inside a QR code',
          'Phishing attacks that embed malicious URLs inside QR codes to bypass text-based email/SMS filters',
          'Backing up contacts using barcodes',
          'A faster way to verify bank branches',
        ],
        correctIndex: 1,
        explanation: 'Quishing hides phishing URLs inside QR images so traditional email/SMS link scanners miss them.',
      },
      {
        id: 'qr-q3',
        question: 'Before opening a link extracted from a QR code, what should a safe scanner do?',
        options: [
          'Automatically open it in full-screen mode',
          'Display the extracted destination as plain text and warn the user first',
          'Automatically download any file linked by the QR',
          'Hide the domain name to keep the screen clean',
        ],
        correctIndex: 1,
        explanation: 'Inspecting the plain-text destination prevents blind redirection to malicious domains or UPI payment traps.',
      },
      {
        id: 'qr-q4',
        question: 'In a UPI URI like "upi://pay?pa=fraud@bank&am=5000", what does "am=5000" mean?',
        options: [
          'Account maturity date',
          'A pre-filled outgoing payment amount of ₹5,000',
          'Authentication mode 5000',
          'Automated cashback credit of ₹5,000',
        ],
        correctIndex: 1,
        explanation: 'The "am" parameter pre-fills the payment amount that will be deducted if the user enters their UPI PIN.',
      },
    ],
  },
  {
    id: 'online-banking-fraud',
    slug: 'online-banking-fraud',
    title: 'Online Banking & UPI Fraud',
    summary: 'Safeguard digital wallets, net banking, and cards against fake customer-care numbers, collect requests, and SIM swap.',
    threatLevelContext: 'High Financial Impact · Direct Account Compromise',
    explanation:
      'Online banking fraud often starts with a poisoned search result: users search Google for a bank or airline helpline, call a fake number planted by scammers, and get guided into approving a UPI "Collect Request" or revealing card CVVs. SIM-swap fraud also hijacks SMS OTPs when attackers obtain a duplicate SIM.',
    realisticExample: {
      scenarioTitle: 'Fake Customer Care Helpline from Search Engine Ad',
      sampleContent:
        'A user searches "XYZ Bank customer care number" and calls the top sponsored ad. The scammer says: "Your refund is ready; open your UPI app and approve the ₹9,999 request I just sent to credit your account."',
      redFlags: [
        'Reliance on an unverified phone number from a search ad instead of the official bank app/website.',
        'Approval of a UPI "Collect / Pay" notification disguised as an incoming refund.',
        'Request to read out debit card expiry date and CVV.',
      ],
    },
    warningSigns: [
      'Customer care numbers found on random blogs, Google Maps pins, or sponsored search ads.',
      'Receiving a UPI "Pay" / "Collect" request when you expected to receive money.',
      'Sudden loss of mobile cellular signal ("No Service") for hours—a possible SIM-swap warning.',
      'Alerts for unfamiliar net-banking logins or new payee additions.',
    ],
    preventionTips: [
      'Save official bank toll-free numbers from the back of your physical card or official bank app.',
      'Set daily transaction limits for UPI, debit cards, and net banking.',
      'Never approve a UPI collect request unless you intentionally initiated a purchase.',
      'Protect your SIM with a carrier PIN/eSIM lock and notify your telecom provider if signal drops unexpectedly.',
    ],
    postIncidentSteps: [
      'Call 1930 immediately—reporting within the first 1–2 hours dramatically improves fund-freeze success.',
      'Contact your bank’s official fraud helpline to block cards, UPI IDs, and net-banking access.',
      'Register a complaint on https://cybercrime.gov.in/ with transaction IDs and bank statements.',
      'Notify your mobile operator immediately if you suspect SIM swapping.',
    ],
    quiz: [
      {
        id: 'ob-q1',
        question: 'Where is the safest place to find your bank’s customer care phone number?',
        options: [
          'The top sponsored ad on a search engine',
          'A comment on a social media post',
          'Printed on the back of your debit/credit card or inside the official banking app',
          'An incoming SMS from an unknown 10-digit number',
        ],
        correctIndex: 2,
        explanation: 'Scammers buy ads and manipulate search listings with fake helpline numbers. Always use the number on your card or official app.',
      },
      {
        id: 'ob-q2',
        question: 'What happens if you approve a UPI "Collect Request" and enter your UPI PIN?',
        options: [
          'You receive the requested amount into your bank',
          'Money is debited from your account and sent to the requester',
          'Your bank balance is only checked',
          'It blocks the sender automatically',
        ],
        correctIndex: 1,
        explanation: 'Approving a UPI collect request with your PIN always sends money out of your account.',
      },
      {
        id: 'ob-q3',
        question: 'What is a key warning sign of a potential SIM-swap attack?',
        options: [
          'Phone battery draining 5% faster',
          'Sudden complete loss of mobile network ("No Service") when others nearby have full signal, alongside bank alerts',
          'Slow Wi-Fi download speed',
          'An app store update notification',
        ],
        correctIndex: 1,
        explanation: 'If an attacker activates a duplicate SIM in your name, your genuine SIM loses network registration suddenly.',
      },
      {
        id: 'ob-q4',
        question: 'Why is setting a lower daily UPI/card limit an effective defense?',
        options: [
          'It makes websites load faster',
          'It caps maximum potential financial loss even if a transaction is mistakenly authorized',
          'It disables OTPs permanently',
          'It blocks all incoming calls',
        ],
        correctIndex: 1,
        explanation: 'Keeping conservative daily limits reduces financial exposure if credentials are compromised.',
      },
    ],
  },
  {
    id: 'social-engineering',
    slug: 'social-engineering',
    title: 'Social Engineering Psychology',
    summary: 'Master the human manipulation tactics—urgency, authority, scarcity, and empathy—that power modern cybercrime.',
    threatLevelContext: 'Foundational Defense · Human-Layer Security',
    explanation:
      'Technical firewalls cannot stop an attacker who convinces a person to hand over the key willingly. Social engineering exploits predictable human triggers: fear of authority, panic over scarcity/deadlines, excitement over windfalls, or empathy for someone pretending to be a colleague or friend.',
    realisticExample: {
      scenarioTitle: 'Impersonated College Principal / Manager WhatsApp Message',
      sampleContent:
        'WhatsApp message from a number using your principal’s photo: "I am in an urgent meeting and cannot take calls. Please buy 5 Amazon Gift Cards of ₹5,000 each for an official guest and send the codes right away. Will reimburse you this evening."',
      redFlags: [
        'Uses a familiar profile photo on an unfamiliar phone number.',
        'Claims inability to take voice calls ("in a meeting") to avoid voice verification.',
        'Requests untraceable gift cards or urgent personal transfers.',
      ],
    },
    warningSigns: [
      'Unusual urgency paired with an excuse why the person cannot speak on a normal call ("in a meeting", "bad signal").',
      'Requests for untraceable payment methods (gift cards, crypto, third-party UPI IDs).',
      'Flattery, exclusivity, or "once-in-a-lifetime" investment deadlines.',
      'Pretexting: caller knows one real detail (like your college or order item) to trick you into trusting the rest.',
    ],
    preventionTips: [
      'Apply the "Verify Out-of-Band" rule: confirm unusual requests by calling the person on their previously saved phone number.',
      'Pause whenever strong emotions (fear, greed, urgency) are triggered—manipulation relies on rushed decisions.',
      'Limit sensitive personal details shared publicly on social media profiles.',
      'Establish a family or team verification habit for emergency financial requests.',
    ],
    postIncidentSteps: [
      'Alert the impersonated person or organization so they can warn other contacts.',
      'Block and report the impersonating account on the messaging platform.',
      'If money or gift-card codes were sent, call 1930 and file a complaint at https://cybercrime.gov.in/.',
      'Review privacy settings across WhatsApp, Instagram, and LinkedIn to restrict profile-photo scraping.',
    ],
    quiz: [
      {
        id: 'se-q1',
        question: 'Your manager messages from an unknown number with their photo asking for urgent gift-card codes while "unable to take calls". What is the best action?',
        options: [
          'Buy the gift cards quickly so you do not delay their meeting',
          'Reply on WhatsApp asking if it is really them',
          'Call your manager directly on their official saved phone number to verify out-of-band',
          'Send half the gift cards first',
        ],
        correctIndex: 2,
        explanation: 'Out-of-band verification via a known trusted channel defeats impersonation immediately.',
      },
      {
        id: 'se-q2',
        question: 'Which psychological trigger do scammers most commonly combine with authority impersonation?',
        options: [
          'Artificial urgency and fear of severe consequences',
          'Long wait times of 30 days',
          'Detailed technical documentation',
          'Open-source code audits',
        ],
        correctIndex: 0,
        explanation: 'Urgency + fear stops people from pausing, consulting peers, or checking official channels.',
      },
      {
        id: 'se-q3',
        question: 'What is "pretexting" in social engineering?',
        options: [
          'Sending a blank SMS before calling',
          'Fabricating a believable scenario using a few real personal details to establish false trust',
          'Installing antivirus software',
          'Encrypting emails before sending',
        ],
        correctIndex: 1,
        explanation: 'Pretexting uses realistic context (such as your workplace, recent order, or college name) to make a scam feel authentic.',
      },
      {
        id: 'se-q4',
        question: 'Why do social engineers frequently demand payment via gift cards or crypto?',
        options: [
          'Because banks charge higher taxes on UPI',
          'Because gift-card codes and crypto transfers are rapid and nearly impossible to reverse once redeemed',
          'Because gift cards include buyer protection',
          'To generate official receipts',
        ],
        correctIndex: 1,
        explanation: 'Gift cards and crypto lack standard banking chargeback or freeze mechanisms once redeemed.',
      },
    ],
  },
];
