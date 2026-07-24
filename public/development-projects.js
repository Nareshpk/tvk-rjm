/* ======================================================
   FUTURE DEVELOPMENT PLANS - வருங்கால திட்டங்கள்
   Static premium showcase section (no PocketBase dependency)
====================================================== */

const FP_CATEGORIES = {
    water: { label: 'குடிநீர் & நீர் மேலாண்மை', theme: 'water' },
    infra: { label: 'சாலை & உள்கட்டமைப்பு', theme: 'infra' },
    health: { label: 'சுகாதாரம்', theme: 'health' },
    education: { label: 'கல்வி', theme: 'education' },
    women: { label: 'மகளிர் நலன்', theme: 'women' },
    youth: { label: 'இளைஞர் நலன்', theme: 'youth' },
    commerce: { label: 'வர்த்தகம்', theme: 'commerce' },
    environment: { label: 'சுற்றுச்சூழல்', theme: 'environment' },
    security: { label: 'பாதுகாப்பு', theme: 'security' },
    digital: { label: 'டிஜிட்டல் சேவை', theme: 'digital' },
    energy: { label: 'எரிசக்தி', theme: 'energy' },
    agriculture: { label: 'விவசாயம்', theme: 'agriculture' },
    welfare: { label: 'சமூக நலன்', theme: 'welfare' }
};

const FP_PRIORITY = {
    high: { label: 'உயர் முன்னுரிமை', cls: 'fp-priority-high' },
    medium: { label: 'நடுத்தர முன்னுரிமை', cls: 'fp-priority-medium' },
    low: { label: 'குறைந்த முன்னுரிமை', cls: 'fp-priority-low' }
};

const FP_STATUS = {
    proposed: { label: 'முன்மொழியப்பட்டது', cls: 'fp-status-proposed', stage: 1 },
    planning: { label: 'திட்டமிடல் கட்டத்தில்', cls: 'fp-status-planning', stage: 2 },
    approval: { label: 'ஒப்புதலுக்காக காத்திருப்பு', cls: 'fp-status-approval', stage: 3 },
    funding: { label: 'நிதி ஒதுக்கீடு கோரப்பட்டது', cls: 'fp-status-funding', stage: 3 }
};

const FP_STAGE_LABELS = ['முன்மொழிவு', 'திட்டமிடல்', 'ஒப்புதல் & நிதி', 'செயல்படுத்தல்'];

const FUTURE_DEVELOPMENT_PLANS = [
    {
        id: 1, category: 'water', icon: 'fa-droplet',
        title: 'குடிநீர் வசதி மேம்பாட்டு திட்டம்',
        problem: 'இராஜேந்திரம் ஊராட்சியில் குடிநீர் பற்றாக்குறை, நிலத்தடி நீர்மட்டம் குறைவு மற்றும் மக்கள்தொகை அதிகரிப்பு காரணமாக பாதுகாப்பான குடிநீர் கிடைப்பதில் சிரமம் உள்ளது.',
        actionPlan: [
            'புதிய மேல்நிலை நீர்த்தேக்கத் தொட்டி அமைத்தல்',
            'அனைத்து தெருக்களிலும் புதிய HDPE/PVC குடிநீர் குழாய்கள் அமைத்தல்',
            'மழைநீர் சேகரிப்பு திட்டம்',
            'குடிநீர் தர பரிசோதனை',
            'நீர் சுத்திகரிப்பு வசதி',
            'நீர்த்தேக்க தொட்டி பராமரிப்பு'
        ],
        benefits: ['100% பாதுகாப்பான குடிநீர்', 'நோய்கள் குறைதல்', 'பெண்களின் நேரம் மிச்சமாகும்', 'நிலத்தடி நீர் உயர்வு', 'நீர் தன்னிறைவு கிராமம்'],
        target: 'இராஜேந்திரம் ஊராட்சியில் அனைத்து குடும்பங்களுக்கும் பாதுகாப்பான குடிநீர் வசதி.',
        budget: '₹1.2 கோடி', budgetLakh: 120, timeline: '18 மாதங்கள்',
        department: 'தமிழ்நாடு குடிநீர் வழங்கல் மற்றும் வடிகால் வாரியம் (TWAD)',
        priority: 'high', status: 'planning'
    },
    {
        id: 2, category: 'infra', icon: 'fa-road',
        title: 'சாலை மேம்பாட்டுத் திட்டம்',
        problem: 'ஊராட்சியின் பல முக்கிய தெருக்கள் மற்றும் உட்பகுதி சாலைகள் பழுதடைந்து, குழிகள் நிறைந்து, மழைக்காலங்களில் போக்குவரத்துக்கு பெரும் இடையூறாக உள்ளது.',
        actionPlan: [
            'பழுதடைந்த சாலைகளை கான்கிரீட் சாலைகளாக மேம்படுத்துதல்',
            'புதிய BT/CC சாலைகள் அமைத்தல்',
            'சாலையோர வடிகால் அமைப்பு',
            'சாலை பாதுகாப்பு அறிகுறிகள் மற்றும் வேக கட்டுப்பாடு',
            'சாலையோர மரம் நடுதல்',
            'தொடர் பராமரிப்பு அட்டவணை'
        ],
        benefits: ['பாதுகாப்பான போக்குவரத்து', 'விபத்துகள் குறைதல்', 'வாகன பழுது செலவு குறைதல்', 'வர்த்தக வளர்ச்சி', 'அவசர சேவைகள் விரைவாக சென்றடைதல்'],
        target: 'ஊராட்சியின் அனைத்து தெருக்களையும் தரமான சாலைகளாக மாற்றுதல்.',
        budget: '₹2.5 கோடி', budgetLakh: 250, timeline: '24 மாதங்கள்',
        department: 'பொதுப்பணித் துறை (PWD)',
        priority: 'high', status: 'funding'
    },
    {
        id: 3, category: 'infra', icon: 'fa-water',
        title: 'வடிகால் அமைப்பு மேம்பாட்டுத் திட்டம்',
        problem: 'முறையான வடிகால் அமைப்பு இல்லாததால், மழைக்காலங்களில் தெருக்களில் நீர் தேங்கி, சாலைகள் சேதமடைந்து, சுகாதாரக் கேடு ஏற்படுகிறது.',
        actionPlan: [
            'அனைத்து முக்கிய தெருக்களிலும் மூடிய வடிகால் அமைத்தல்',
            'மழைநீர் வெளியேற்ற வாய்க்கால்கள் அமைத்தல்',
            'தேங்கும் பகுதிகளை அடையாளம் கண்டு சரிசெய்தல்',
            'வடிகால் இணைப்பு புள்ளிகள் அமைத்தல்',
            'தொடர்ந்து சுத்தம் செய்யும் அட்டவணை'
        ],
        benefits: ['மழைநீர் தேக்கம் இல்லாமல் போதல்', 'சாலை சேதம் குறைதல்', 'கொசு தொல்லை குறைதல்', 'சுகாதார முன்னேற்றம்', 'சொத்து சேதம் தடுப்பு'],
        target: 'ஊராட்சி முழுவதும் அறிவியல்பூர்வமான வடிகால் வலையமைப்பு.',
        budget: '₹1.8 கோடி', budgetLakh: 180, timeline: '20 மாதங்கள்',
        department: 'பொதுப்பணித் துறை (PWD)',
        priority: 'high', status: 'proposed'
    },
    {
        id: 4, category: 'infra', icon: 'fa-lightbulb',
        title: 'தெருவிளக்கு மேம்பாட்டுத் திட்டம்',
        problem: 'பல தெருக்களில் போதிய விளக்குகள் இல்லாததால் இரவு நேரங்களில் பாதுகாப்பின்மை மற்றும் விபத்து அபாயம் அதிகரித்துள்ளது.',
        actionPlan: [
            'அனைத்து தெருக்களிலும் LED தெருவிளக்குகள் பொருத்துதல்',
            'சோலார் தெருவிளக்குகள் நிறுவுதல்',
            'பழுதடைந்த மின் கம்பங்கள் மாற்றுதல்',
            'தானியங்கி ஆன்/ஆஃப் சென்சார் அமைப்பு',
            'தொடர் பராமரிப்பு குழு அமைத்தல்'
        ],
        benefits: ['இரவு நேர பாதுகாப்பு', 'மின் சேமிப்பு (சோலார்)', 'பெண்கள் மற்றும் மாணவர் பாதுகாப்பு', 'குற்றங்கள் குறைதல்', 'சூழல் நட்பு எரிசக்தி பயன்பாடு'],
        target: 'ஊராட்சியின் ஒவ்வொரு தெருவும் இரவு நேரத்தில் முழுமையாக ஒளிரச் செய்தல்.',
        budget: '₹65 லட்சம்', budgetLakh: 65, timeline: '10 மாதங்கள்',
        department: 'தமிழ்நாடு மின்சார வாரியம் (TANGEDCO)',
        priority: 'medium', status: 'planning'
    },
    {
        id: 5, category: 'health', icon: 'fa-hospital',
        title: 'அரசு சுகாதார மைய மேம்பாட்டுத் திட்டம்',
        problem: 'ஊராட்சியில் போதுமான சுகாதார வசதிகள் இல்லாததால், மக்கள் சிறு நோய்களுக்கு கூட தொலைதூர நகரங்களை நாட வேண்டியுள்ளது.',
        actionPlan: [
            'புதிய பிரதம சுகாதார நிலையம் கட்டுதல்',
            '24/7 மருத்துவர் மற்றும் செவிலியர் நியமனம்',
            'அவசர சிகிச்சை வாகனம் (ஆம்புலன்ஸ்) வழங்கல்',
            'அடிப்படை மருத்துவ பரிசோதனை உபகரணங்கள்',
            'இலவச மருந்து விநியோகம்',
            'தொடர் சுகாதார முகாம்கள்'
        ],
        benefits: ['உடனடி மருத்துவ சேவை', 'தாய்-சேய் நல பராமரிப்பு', 'மருத்துவ செலவு குறைதல்', 'அவசர சிகிச்சை கிடைப்பு', 'நோய் தடுப்பு விழிப்புணர்வு'],
        target: 'ஊராட்சியில் அனைவருக்கும் அணுகக்கூடிய தரமான சுகாதார சேவை.',
        budget: '₹3 கோடி', budgetLakh: 300, timeline: '30 மாதங்கள்',
        department: 'தமிழ்நாடு சுகாதாரத் துறை',
        priority: 'high', status: 'approval'
    },
    {
        id: 6, category: 'education', icon: 'fa-school',
        title: 'புதிய பள்ளி கட்டிட மேம்பாட்டுத் திட்டம்',
        problem: 'தற்போதுள்ள பள்ளிக் கட்டிடங்கள் பழுதடைந்து, போதிய வகுப்பறைகள் மற்றும் அடிப்படை வசதிகள் இல்லாததால் மாணவர்களின் கல்வி பாதிக்கப்படுகிறது.',
        actionPlan: [
            'புதிய வகுப்பறை தொகுதிகள் கட்டுதல்',
            'தரமான கழிப்பறை மற்றும் குடிநீர் வசதி',
            'நூலகம் மற்றும் கணினி அறை அமைத்தல்',
            'விளையாட்டு மைதானம் மேம்பாடு',
            'சூரிய மின்சக்தி வசதி',
            'பாதுகாப்பு சுவர் அமைத்தல்'
        ],
        benefits: ['சிறந்த கற்றல் சூழல்', 'மாணவர் விடுமுறை குறைதல்', 'பாதுகாப்பான கல்வி வளாகம்', 'டிஜிட்டல் கல்வி வாய்ப்பு', 'பெற்றோர் நம்பிக்கை அதிகரிப்பு'],
        target: 'ஊராட்சியின் அனைத்து குழந்தைகளுக்கும் தரமான உள்கட்டமைப்புடன் கூடிய கல்வி.',
        budget: '₹2.2 கோடி', budgetLakh: 220, timeline: '24 மாதங்கள்',
        department: 'பள்ளிக் கல்வித் துறை',
        priority: 'high', status: 'proposed'
    },
    {
        id: 7, category: 'education', icon: 'fa-book-open',
        title: 'பொது நூலக மேம்பாட்டுத் திட்டம்',
        problem: 'ஊராட்சியில் மாணவர்கள் மற்றும் போட்டித் தேர்வு எழுத விரும்புவோருக்கு படிக்க ஒரு முறையான நூலக வசதி இல்லை.',
        actionPlan: [
            'புதிய நூலக கட்டிடம் அமைத்தல்',
            'போட்டித் தேர்வு புத்தகங்கள் மற்றும் பத்திரிகைகள் வழங்கல்',
            'டிஜிட்டல் வாசிப்பு மூலை அமைத்தல்',
            'இலவச Wi-Fi வசதி',
            'தொடர் நூல் புதுப்பித்தல்'
        ],
        benefits: ['மாணவர் கல்வி முன்னேற்றம்', 'போட்டித் தேர்வு தயாரிப்பு வசதி', 'இலவச கல்வி வளங்கள்', 'சமூக வாசிப்பு பழக்கம் அதிகரிப்பு', 'இளைஞர் திறன் மேம்பாடு'],
        target: 'ஒவ்வொரு மாணவருக்கும் இலவச நூலக வசதி கிடைக்கச் செய்தல்.',
        budget: '₹40 லட்சம்', budgetLakh: 40, timeline: '12 மாதங்கள்',
        department: 'ஊரக வளர்ச்சி மற்றும் பஞ்சாயத்து ராஜ் துறை',
        priority: 'medium', status: 'planning'
    },
    {
        id: 8, category: 'women', icon: 'fa-venus',
        title: 'பெண்கள் திறன் மேம்பாட்டு மையத் திட்டம்',
        problem: 'ஊராட்சியில் பெண்களுக்கான தொழில் திறன் பயிற்சி மற்றும் சுயதொழில் வாய்ப்புகள் குறைவாக உள்ளதால் பொருளாதார சுயசார்பு பாதிக்கப்படுகிறது.',
        actionPlan: [
            'பெண்கள் திறன் மேம்பாட்டு பயிற்சி மையம் அமைத்தல்',
            'தையல், கைவினை, IT பயிற்சி வழங்கல்',
            'சுயஉதவிக் குழுக்களுக்கு ஆதரவு',
            'வங்கிக் கடன் மற்றும் மானிய வழிகாட்டுதல்',
            'சந்தைப்படுத்தல் உதவி'
        ],
        benefits: ['பெண்கள் பொருளாதார சுயசார்பு', 'புதிய வேலைவாய்ப்பு உருவாக்கம்', 'குடும்ப வருமான அதிகரிப்பு', 'சுயதொழில் முன்னேற்றம்', 'பெண்கள் தலைமைத்துவ மேம்பாடு'],
        target: 'ஊராட்சியில் 500+ பெண்களுக்கு திறன் பயிற்சி மற்றும் சுயதொழில் வாய்ப்பு.',
        budget: '₹55 லட்சம்', budgetLakh: 55, timeline: '15 மாதங்கள்',
        department: 'மகளிர் மற்றும் குழந்தைகள் நல அபிவிருத்தித் துறை',
        priority: 'medium', status: 'proposed'
    },
    {
        id: 9, category: 'youth', icon: 'fa-futbol',
        title: 'இளைஞர் விளையாட்டு மையத் திட்டம்',
        problem: 'இளைஞர்களுக்கான முறையான விளையாட்டு மைதானம் மற்றும் பயிற்சி வசதிகள் இல்லாததால் திறமைகள் வெளிக்கொணரப்படவில்லை.',
        actionPlan: [
            'பல்நோக்கு விளையாட்டு மைதானம் அமைத்தல்',
            'கால்பந்து, கபடி, வாலிபால் மைதானங்கள்',
            'ஜிம் மற்றும் உடற்பயிற்சி உபகரணங்கள்',
            'பயிற்சியாளர் நியமனம்',
            'ஆண்டு விளையாட்டு போட்டிகள் நடத்துதல்'
        ],
        benefits: ['இளைஞர் திறமை வளர்ச்சி', 'உடல் ஆரோக்கியம் மேம்பாடு', 'தேசிய அளவிலான வீரர்கள் உருவாக்கம்', 'இளைஞர்களை நல்வழிப்படுத்துதல்', 'சமூக ஒற்றுமை அதிகரிப்பு'],
        target: 'ஊராட்சியின் ஒவ்வொரு இளைஞனுக்கும் விளையாட்டு வாய்ப்பு வழங்குதல்.',
        budget: '₹85 லட்சம்', budgetLakh: 85, timeline: '14 மாதங்கள்',
        department: 'இளைஞர் நலன் மற்றும் விளையாட்டுத் துறை',
        priority: 'medium', status: 'planning'
    },
    {
        id: 10, category: 'infra', icon: 'fa-bus',
        title: 'பேருந்து நிலைய மேம்பாட்டுத் திட்டம்',
        problem: 'முறையான பேருந்து நிறுத்தம் இல்லாததால் பயணிகள், குறிப்பாக மாணவர்கள் மற்றும் பெண்கள் வெயில் மற்றும் மழையில் சிரமப்படுகின்றனர்.',
        actionPlan: [
            'கூரையுடன் கூடிய பேருந்து நிறுத்த கட்டிடம் அமைத்தல்',
            'உட்காரும் வசதி மற்றும் விளக்கு அமைப்பு',
            'பயணிகள் தகவல் பலகை நிறுவுதல்',
            'பாதுகாப்பு CCTV கேமரா',
            'மாற்றுத்திறனாளிகளுக்கான ர்யாம்ப் வசதி'
        ],
        benefits: ['பயணிகள் வசதி மேம்பாடு', 'மாணவர் பாதுகாப்பு', 'வெயில்/மழையிலிருந்து பாதுகாப்பு', 'ஒழுங்கான போக்குவரத்து', 'ஊராட்சி அழகுபடுத்தல்'],
        target: 'முக்கிய சாலையோரங்களில் தரமான பேருந்து நிறுத்தங்கள் அமைத்தல்.',
        budget: '₹30 லட்சம்', budgetLakh: 30, timeline: '8 மாதங்கள்',
        department: 'தமிழ்நாடு அரசு போக்குவரத்துக் கழகம்',
        priority: 'low', status: 'proposed'
    },
    {
        id: 11, category: 'commerce', icon: 'fa-store',
        title: 'சந்தை வளாக மேம்பாட்டுத் திட்டம்',
        problem: 'ஒழுங்கமைக்கப்படாத சந்தை வளாகம் காரணமாக விற்பனையாளர்கள் மற்றும் வாங்குபவர்கள் சுகாதாரமற்ற சூழலில் வர்த்தகம் செய்ய வேண்டியுள்ளது.',
        actionPlan: [
            'முறையான சந்தை கட்டிட வளாகம் அமைத்தல்',
            'கடைகளுக்கு தனித்தனி தளங்கள் ஒதுக்கீடு',
            'கழிவு மேலாண்மை வசதி',
            'குடிநீர் மற்றும் கழிப்பறை வசதி',
            'வாகன நிறுத்துமிட வசதி'
        ],
        benefits: ['ஒழுங்கமைக்கப்பட்ட வர்த்தகம்', 'சுகாதாரமான சூழல்', 'வியாபாரிகள் வருமான அதிகரிப்பு', 'நுகர்வோர் வசதி மேம்பாடு', 'உள்ளூர் பொருளாதார வளர்ச்சி'],
        target: 'ஊராட்சியின் அனைத்து வியாபாரிகளுக்கும் ஒழுங்கமைக்கப்பட்ட சந்தை வசதி.',
        budget: '₹1.1 கோடி', budgetLakh: 110, timeline: '16 மாதங்கள்',
        department: 'ஊரக வளர்ச்சி மற்றும் பஞ்சாயத்து ராஜ் துறை',
        priority: 'medium', status: 'funding'
    },
    {
        id: 12, category: 'environment', icon: 'fa-recycle',
        title: 'கழிவு மேலாண்மை திட்டம்',
        problem: 'முறையான கழிவு சேகரிப்பு மற்றும் அப்புறப்படுத்தும் அமைப்பு இல்லாததால் தெருக்களில் குப்பை குவிந்து சுற்றுச்சூழல் மாசு ஏற்படுகிறது.',
        actionPlan: [
            'வீடு வீடாக குப்பை சேகரிப்பு அமைப்பு',
            'ஈரக்/உலர் கழிவு பிரிப்பு விழிப்புணர்வு',
            'மத்திய கழிவு மேலாண்மை நிலையம் அமைத்தல்',
            'கம்போஸ்ட் உரம் தயாரிப்பு யூனிட்',
            'கழிவு சேகரிப்பு வாகனங்கள் வாங்குதல்'
        ],
        benefits: ['சுத்தமான தெருக்கள்', 'சுற்றுச்சூழல் மாசு குறைதல்', 'இயற்கை உரம் உற்பத்தி', 'நோய் பரவல் தடுப்பு', 'சுத்தமான ஊராட்சி மாதிரி'],
        target: '100% கழிவு பிரிப்பு மற்றும் அறிவியல்பூர்வ அப்புறப்படுத்தல்.',
        budget: '₹95 லட்சம்', budgetLakh: 95, timeline: '12 மாதங்கள்',
        department: 'ஊரக வளர்ச்சி மற்றும் பஞ்சாயத்து ராஜ் துறை',
        priority: 'high', status: 'planning'
    },
    {
        id: 13, category: 'security', icon: 'fa-video',
        title: 'CCTV பாதுகாப்பு கண்காணிப்புத் திட்டம்',
        problem: 'ஊராட்சியில் போதிய கண்காணிப்பு அமைப்பு இல்லாததால் திருட்டு, சமூக விரோத செயல்கள் கட்டுப்படுத்த முடியவில்லை.',
        actionPlan: [
            'முக்கிய சந்திப்புகளில் CCTV கேமராக்கள் நிறுவுதல்',
            '24/7 கண்காணிப்பு கட்டுப்பாட்டு அறை அமைத்தல்',
            'காவல் நிலையத்துடன் இணைப்பு',
            'AI அடிப்படையிலான எச்சரிக்கை அமைப்பு',
            'தொடர் பராமரிப்பு ஒப்பந்தம்'
        ],
        benefits: ['குற்ற வரம்பு குறைதல்', 'பெண்கள்/குழந்தைகள் பாதுகாப்பு', 'ஆதார சேகரிப்பு எளிமை', 'மக்களிடையே பாதுகாப்பு உணர்வு', 'போக்குவரத்து கண்காணிப்பு'],
        target: 'ஊராட்சியின் அனைத்து முக்கிய பகுதிகளையும் கண்காணிப்பு வலையமைப்பின் கீழ் கொண்டுவருதல்.',
        budget: '₹48 லட்சம்', budgetLakh: 48, timeline: '9 மாதங்கள்',
        department: 'மாவட்ட காவல் துறை & ஊராட்சி நிர்வாகம்',
        priority: 'medium', status: 'proposed'
    },
    {
        id: 14, category: 'digital', icon: 'fa-city',
        title: 'Smart Village டிஜிட்டல் திட்டம்',
        problem: 'ஊராட்சியில் நவீன தொழில்நுட்ப வசதிகள் மற்றும் டிஜிட்டல் உள்கட்டமைப்பு இல்லாததால் நிர்வாக சேவைகள் தாமதமாகின்றன.',
        actionPlan: [
            'பொது இடங்களில் இலவச Wi-Fi வசதி',
            'டிஜிட்டல் தகவல் பலகைகள் அமைத்தல்',
            'ஸ்மார்ட் நீர்/மின் மீட்டர் நிறுவுதல்',
            'ஆன்லைன் புகார் & சேவை போர்டல்',
            'ஊராட்சி மொபைல் செயலி உருவாக்கம்'
        ],
        benefits: ['வேகமான நிர்வாக சேவைகள்', 'வெளிப்படைத்தன்மை அதிகரிப்பு', 'இளைஞர்களுக்கு டிஜிட்டல் அணுகல்', 'காலதாமதம் இன்றி சேவைகள்', 'நவீன ஊராட்சி மாதிரி'],
        target: 'இராஜேந்திரம் ஊராட்சியை மாநிலத்தின் முன்னோடி Smart Village ஆக மாற்றுதல்.',
        budget: '₹1.5 கோடி', budgetLakh: 150, timeline: '24 மாதங்கள்',
        department: 'தகவல் தொழில்நுட்பத் துறை & ஊரக வளர்ச்சித் துறை',
        priority: 'medium', status: 'approval'
    },
    {
        id: 15, category: 'energy', icon: 'fa-solar-panel',
        title: 'சூரிய மின்சக்தி (Solar Energy) திட்டம்',
        problem: 'அதிகரித்து வரும் மின் கட்டணம் மற்றும் அடிக்கடி ஏற்படும் மின்தடை காரணமாக பொது கட்டிடங்கள் மற்றும் தெருவிளக்குகள் பாதிக்கப்படுகின்றன.',
        actionPlan: [
            'ஊராட்சி அலுவலகம், பள்ளி மீது சோலார் பேனல் நிறுவுதல்',
            'சோலார் தெருவிளக்குகள் அமைத்தல்',
            'சோலார் நீர் இறைக்கும் மோட்டார் வசதி',
            'மின் சேமிப்பு பேட்டரி பேங்க் அமைத்தல்',
            'பராமரிப்பு பயிற்சி வழங்கல்'
        ],
        benefits: ['மின் கட்டண சேமிப்பு', 'சூழல் நட்பு எரிசக்தி', 'மின்தடை போது தடையற்ற சேவை', 'கார்பன் உமிழ்வு குறைப்பு', 'நீண்டகால செலவு சேமிப்பு'],
        target: 'ஊராட்சியின் அனைத்து பொது கட்டிடங்களையும் சூரிய சக்தியில் இயக்குதல்.',
        budget: '₹1.3 கோடி', budgetLakh: 130, timeline: '18 மாதங்கள்',
        department: 'தமிழ்நாடு புதுப்பிக்கத்தக்க எரிசக்தி முகமை (TEDA)',
        priority: 'medium', status: 'proposed'
    },
    {
        id: 16, category: 'environment', icon: 'fa-tree',
        title: 'மரக்கன்று நடுதல் திட்டம்',
        problem: 'மரங்கள் வெட்டப்படுவதால் ஊராட்சியில் பசுமை பகுதி குறைந்து, வெப்பநிலை அதிகரிப்பு மற்றும் சுற்றுச்சூழல் சமநிலை பாதிக்கப்படுகிறது.',
        actionPlan: [
            'சாலையோரங்களில் நிழல் தரும் மரங்கள் நடுதல்',
            'பள்ளி, ஆலய வளாகங்களில் மரக்கன்று நடுதல்',
            'பழம் தரும் மரங்கள் விநியோகம்',
            'மரங்களுக்கு நீர்ப்பாசன வசதி',
            'பராமரிப்பு பொறுப்பு குழுக்கள் அமைத்தல்'
        ],
        benefits: ['பசுமை பகுதி அதிகரிப்பு', 'வெப்பநிலை குறைப்பு', 'காற்று மாசு குறைதல்', 'மழை பொழிவு அதிகரிப்பு', 'சுற்றுச்சூழல் சமநிலை'],
        target: 'ஊராட்சி முழுவதும் 10,000 மரக்கன்றுகள் நடுதல் மற்றும் பராமரிப்பு.',
        budget: '₹25 லட்சம்', budgetLakh: 25, timeline: '12 மாதங்கள்',
        department: 'வனத் துறை & சுற்றுச்சூழல் மேலாண்மை',
        priority: 'medium', status: 'planning'
    },
    {
        id: 17, category: 'water', icon: 'fa-cloud-rain',
        title: 'மழைநீர் சேகரிப்புத் திட்டம்',
        problem: 'மழைநீர் சேமிக்கப்படாமல் வீணாகி வடிந்து போவதால் நிலத்தடி நீர்மட்டம் தொடர்ந்து குறைந்து வருகிறது.',
        actionPlan: [
            'ஒவ்வொரு வீட்டிலும் மழைநீர் சேகரிப்பு அமைப்பு கட்டாயமாக்குதல்',
            'பொது கட்டிடங்களில் மழைநீர் சேகரிப்பு தொட்டி அமைத்தல்',
            'நிலத்தடி நீர் ஊடுருவல் குழிகள் அமைத்தல்',
            'ஏரி/குளங்கள் ஆழப்படுத்துதல்',
            'விழிப்புணர்வு பயிற்சி வழங்கல்'
        ],
        benefits: ['நிலத்தடி நீர்மட்டம் உயர்வு', 'வேனிற்கால நீர் பற்றாக்குறை குறைதல்', 'மழைநீர் வீணாவது தடுப்பு', 'விவசாய நீர்ப்பாசன மேம்பாடு', 'நீடித்த நீர் ஆதாரம்'],
        target: 'ஊராட்சியின் ஒவ்வொரு கட்டிடத்திலும் மழைநீர் சேகரிப்பு அமைப்பு நிறுவுதல்.',
        budget: '₹50 லட்சம்', budgetLakh: 50, timeline: '12 மாதங்கள்',
        department: 'நிலத்தடி நீர் வளத்துறை (WRD)',
        priority: 'high', status: 'proposed'
    },
    {
        id: 18, category: 'digital', icon: 'fa-laptop-code',
        title: 'Digital Panchayat நிர்வாக மேம்பாட்டுத் திட்டம்',
        problem: 'ஊராட்சி அலுவலக பணிகள் கையேடு முறையில் நடப்பதால் சான்றிதழ்கள், பதிவுகள் பெறுவதில் மக்கள் அதிக நேரம் மற்றும் பயணம் செலவிட வேண்டியுள்ளது.',
        actionPlan: [
            'ஊராட்சி அலுவலக முழுமையான டிஜிட்டல்மயமாக்கல்',
            'ஆன்லைன் சான்றிதழ் விண்ணப்ப வசதி',
            'பயோமெட்ரிக் வருகைப் பதிவு அமைப்பு',
            'பொது சேவை மையம் (CSC) மேம்பாடு',
            'ஊழியர்களுக்கு கணினி பயிற்சி'
        ],
        benefits: ['வேகமான சேவை வழங்கல்', 'ஊழல் குறைப்பு', 'காகிதப் பணிகள் குறைதல்', 'மக்களுக்கு நேர சேமிப்பு', 'வெளிப்படையான நிர்வாகம்'],
        target: 'ஊராட்சி அலுவலகத்தை முழுமையான டிஜிட்டல் சேவை மையமாக மாற்றுதல்.',
        budget: '₹60 லட்சம்', budgetLakh: 60, timeline: '10 மாதங்கள்',
        department: 'ஊரக வளர்ச்சி மற்றும் பஞ்சாயத்து ராஜ் துறை',
        priority: 'medium', status: 'planning'
    },
    {
        id: 19, category: 'agriculture', icon: 'fa-tractor',
        title: 'விவசாய சேவை மைய மேம்பாட்டுத் திட்டம்',
        problem: 'விவசாயிகளுக்கு நவீன வேளாண் தொழில்நுட்பம், உரம், விதை மற்றும் கடன் வசதிகள் பற்றிய தகவல்கள் உரிய நேரத்தில் கிடைக்காததால் விளைச்சல் பாதிக்கப்படுகிறது.',
        actionPlan: [
            'விவசாய சேவை மையம் அமைத்தல்',
            'மண் பரிசோதனை ஆய்வகம் நிறுவுதல்',
            'நவீன வேளாண் இயந்திரங்கள் வாடகைக்கு வழங்குதல்',
            'உரம்/விதை மானிய விநியோகம்',
            'வேளாண் விழிப்புணர்வு பயிற்சி வகுப்புகள்'
        ],
        benefits: ['விளைச்சல் அதிகரிப்பு', 'விவசாயி வருமான உயர்வு', 'நவீன தொழில்நுட்ப அணுகல்', 'உரம்/விதை நேரடி கிடைப்பு', 'இயந்திரமயமாக்கல் ஊக்குவிப்பு'],
        target: 'ஊராட்சியின் அனைத்து விவசாயிகளுக்கும் ஒருங்கிணைந்த வேளாண் சேவைகள்.',
        budget: '₹90 லட்சம்', budgetLakh: 90, timeline: '16 மாதங்கள்',
        department: 'வேளாண்மைத் துறை',
        priority: 'high', status: 'funding'
    },
    {
        id: 20, category: 'welfare', icon: 'fa-hands-holding-heart',
        title: 'சமூக நல மைய மேம்பாட்டுத் திட்டம்',
        problem: 'முதியோர், மாற்றுத்திறனாளிகள் மற்றும் ஏழை மக்களுக்கான நலத்திட்டங்கள் ஒருங்கிணைந்த முறையில் வழங்கப்படாததால் தகுதியானவர்கள் பலரும் பயன் பெறாமல் உள்ளனர்.',
        actionPlan: [
            'சமூக நல மைய கட்டிடம் அமைத்தல்',
            'முதியோர் ஓய்வு இல்லம் & பகல் பராமரிப்பு மையம்',
            'மாற்றுத்திறனாளிகளுக்கான உதவி உபகரண விநியோகம்',
            'நலத்திட்ட விண்ணப்ப உதவி மையம்',
            'தொடர் நல முகாம்கள் நடத்துதல்'
        ],
        benefits: ['தகுதியான அனைவருக்கும் நலத்திட்ட பயன்', 'முதியோர் பராமரிப்பு மேம்பாடு', 'மாற்றுத்திறனாளிகள் வாழ்க்கைத் தரம் உயர்வு', 'ஏழை குடும்பங்களுக்கு ஆதரவு', 'சமூக பாதுகாப்பு வலையமைப்பு'],
        target: 'ஊராட்சியில் உள்ள அனைத்து தகுதியான குடும்பங்களையும் நலத்திட்டங்களின் கீழ் கொண்டுவருதல்.',
        budget: '₹70 லட்சம்', budgetLakh: 70, timeline: '14 மாதங்கள்',
        department: 'சமூக நலத் துறை',
        priority: 'high', status: 'proposed'
    }
];

/* ------------------------------------------------------
   Rendering
------------------------------------------------------ */
function fpBuildStageTracker(statusKey) {
    const currentStage = (FP_STATUS[statusKey] || FP_STATUS.proposed).stage;
    return `
        <div class="fp-stage-tracker" aria-hidden="true">
            ${FP_STAGE_LABELS.map((label, i) => {
                const stepNum = i + 1;
                const state = stepNum < currentStage ? 'done' : (stepNum === currentStage ? 'current' : 'upcoming');
                return `
                    <div class="fp-stage fp-stage-${state}">
                        <span class="fp-stage-dot">${state === 'done' ? '<i class="fas fa-check"></i>' : stepNum}</span>
                        <span class="fp-stage-label">${label}</span>
                    </div>
                `;
            }).join('<div class="fp-stage-line"></div>')}
        </div>
    `;
}

function fpBuildCard(plan, index) {
    const category = FP_CATEGORIES[plan.category] || {};
    const priority = FP_PRIORITY[plan.priority] || FP_PRIORITY.medium;
    const status = FP_STATUS[plan.status] || FP_STATUS.proposed;
    const bodyId = `fp-body-${plan.id}`;
    const delay = (index % 4) * 100;

    return `
        <article class="fp-card" data-category="${plan.category}" data-aos="fade-up" data-aos-delay="${delay}">
            <button type="button" class="fp-card-header theme-${category.theme}" aria-expanded="false" aria-controls="${bodyId}">
                <span class="fp-card-icon"><i class="fas ${plan.icon}"></i></span>
                <span class="fp-card-headtext">
                    <span class="fp-card-index">திட்டம் #${String(plan.id).padStart(2, '0')} &middot; ${category.label || ''}</span>
                    <span class="fp-card-title">${plan.title}</span>
                </span>
                <span class="fp-card-chevron"><i class="fas fa-chevron-down"></i></span>
            </button>

            <div class="fp-card-summary">
                <div class="fp-badge-row">
                    <span class="fp-badge ${priority.cls}"><i class="fas fa-flag"></i> ${priority.label}</span>
                    <span class="fp-badge ${status.cls}"><i class="fas fa-circle-dot"></i> ${status.label}</span>
                </div>
                <div class="fp-meta-row">
                    <span class="fp-meta-chip"><i class="fas fa-sack-dollar"></i> ${plan.budget}</span>
                    <span class="fp-meta-chip"><i class="fas fa-hourglass-half"></i> ${plan.timeline}</span>
                    <span class="fp-meta-chip"><i class="fas fa-building-columns"></i> ${plan.department}</span>
                </div>
                ${fpBuildStageTracker(plan.status)}
            </div>

            <div class="fp-card-collapse" id="${bodyId}">
                <div class="fp-card-collapse-inner">
                    <div class="fp-card-section fp-section-problem">
                        <h4><i class="fas fa-triangle-exclamation"></i> பிரச்சனை</h4>
                        <p>${plan.problem}</p>
                    </div>
                    <div class="fp-card-section">
                        <h4><i class="fas fa-list-check"></i> செயல்திட்டம்</h4>
                        <ul class="fp-action-list">
                            ${plan.actionPlan.map(item => `<li>${item}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="fp-card-section">
                        <h4><i class="fas fa-thumbs-up"></i> எதிர்பார்க்கப்படும் பயன்கள்</h4>
                        <ul class="fp-benefit-list">
                            ${plan.benefits.map(item => `<li><i class="fas fa-check"></i> ${item}</li>`).join('')}
                        </ul>
                    </div>
                    <div class="fp-card-section fp-section-target">
                        <h4><i class="fas fa-bullseye"></i> இலக்கு</h4>
                        <p>${plan.target}</p>
                    </div>
                </div>
            </div>

            <button type="button" class="fp-toggle-text" aria-expanded="false" aria-controls="${bodyId}">
                <span class="fp-toggle-label-more">முழு விவரம் காண</span>
                <span class="fp-toggle-label-less">சுருக்கமாகக் காண்பி</span>
                <i class="fas fa-chevron-down"></i>
            </button>
        </article>
    `;
}

function fpToggleCard(card) {
    const isOpen = card.classList.toggle('is-open');
    card.querySelectorAll('[aria-expanded]').forEach(el => el.setAttribute('aria-expanded', String(isOpen)));
}

function fpRenderGrid() {
    const grid = document.getElementById('futurePlansGrid');
    if (!grid) return;

    grid.innerHTML = FUTURE_DEVELOPMENT_PLANS.map((plan, i) => fpBuildCard(plan, i)).join('');

    grid.querySelectorAll('.fp-card').forEach(card => {
        const header = card.querySelector('.fp-card-header');
        const toggleText = card.querySelector('.fp-toggle-text');
        [header, toggleText].forEach(btn => {
            btn.addEventListener('click', () => fpToggleCard(card));
        });
    });
}

function fpRenderFilters() {
    const nav = document.getElementById('fpFilterNav');
    if (!nav) return;

    const usedCategories = [...new Set(FUTURE_DEVELOPMENT_PLANS.map(p => p.category))];

    const buttons = ['<button type="button" class="fp-filter-btn active" data-filter="all">அனைத்தும் <span>' + FUTURE_DEVELOPMENT_PLANS.length + '</span></button>']
        .concat(usedCategories.map(key => {
            const count = FUTURE_DEVELOPMENT_PLANS.filter(p => p.category === key).length;
            return `<button type="button" class="fp-filter-btn" data-filter="${key}">${FP_CATEGORIES[key].label} <span>${count}</span></button>`;
        }));

    nav.innerHTML = `<div class="fp-filter-scroll">${buttons.join('')}</div>`;

    nav.querySelectorAll('.fp-filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            nav.querySelectorAll('.fp-filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');
            const grid = document.getElementById('futurePlansGrid');
            if (!grid) return;

            grid.querySelectorAll('.fp-card').forEach(card => {
                const show = filter === 'all' || card.getAttribute('data-category') === filter;
                card.classList.toggle('fp-card-hidden', !show);
            });
        });
    });
}

function fpAnimateCount(el, target) {
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        el.textContent = Math.ceil(progress * target).toLocaleString('ta-IN');
        if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
}

function fpRenderStats() {
    const totalPlans = FUTURE_DEVELOPMENT_PLANS.length;
    const totalBudgetLakh = FUTURE_DEVELOPMENT_PLANS.reduce((sum, p) => sum + (p.budgetLakh || 0), 0);
    const highPriorityCount = FUTURE_DEVELOPMENT_PLANS.filter(p => p.priority === 'high').length;
    const categoriesCount = new Set(FUTURE_DEVELOPMENT_PLANS.map(p => p.category)).size;

    const budgetDisplay = totalBudgetLakh >= 100
        ? (totalBudgetLakh / 100).toFixed(1) + '+ கோடி'
        : totalBudgetLakh + '+ லட்சம்';

    const stats = [
        { icon: 'fa-diagram-project', value: totalPlans, suffix: '', label: 'மொத்த வருங்கால திட்டங்கள்' },
        { icon: 'fa-sack-dollar', value: null, display: '₹' + budgetDisplay, label: 'மதிப்பிடப்பட்ட மொத்த பட்ஜெட்' },
        { icon: 'fa-flag', value: highPriorityCount, suffix: '', label: 'உயர் முன்னுரிமை திட்டங்கள்' },
        { icon: 'fa-layer-group', value: categoriesCount, suffix: '', label: 'மேம்பாட்டுத் துறைகள்' }
    ];

    const container = document.getElementById('futurePlansStats');
    if (!container) return;

    container.innerHTML = stats.map(s => `
        <div class="fp-stat-card" data-aos="zoom-in">
            <div class="fp-stat-icon"><i class="fas ${s.icon}"></i></div>
            <h3 class="fp-stat-number">${s.display ? s.display : '0'}</h3>
            <p>${s.label}</p>
        </div>
    `).join('');

    if (typeof IntersectionObserver === 'undefined') return;

    const numberEls = container.querySelectorAll('.fp-stat-number');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const idx = [...numberEls].indexOf(entry.target);
            const stat = stats[idx];
            if (stat && stat.value !== null) {
                fpAnimateCount(entry.target, stat.value);
            }
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.4 });

    numberEls.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('futurePlansGrid')) return;

    fpRenderStats();
    fpRenderFilters();
    fpRenderGrid();
});
