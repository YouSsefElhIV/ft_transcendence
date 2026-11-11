




import { ShieldCheck, LockKeyhole, Database, Cookie, UserRound, Clock, Eye, FileText, Mail, ChevronRight } from "lucide-react";

export default function Privacy() {

    const contents = [
        "What Information Do We Collect?",
        "How Do We Process Your Information?",
        "When and With Whom Do We Share Your Personal Information?",
        "Do We Use Cookies and Other Tracking Technologies?",
        "How Do We Handle Your Social Logins?",
        "How Long Do We Keep Your Information?",
        "How Do We Keep Your Information Safe?",
        "Do We Collect Information From Minors?",
        "What Are Your Privacy Rights?",
        "Controls for Do-Not-Track Features",
        "Chess Gameplay and Player Statistics",
        "Account Security and Moderation",
        "Third-Party Authentication Services",
        "Public Player Information",
        "Do We Make Updates to This Notice?",
        "How Can You Contact Us About This Notice?",
        "How Can You Review, Update, or Delete the Data We Collect From You?"
    ];

    const keyPoints = [
        {
            icon: Database,
            question: "What personal information do we process?",
            answer: "We may process information you provide when creating an account or using our services, such as your name, email address, username, and profile photo."
        },
        {
            icon: ShieldCheck,
            question: "Do we process sensitive personal information?",
            answer: "We do not process sensitive personal information."
        },
        {
            icon: UserRound,
            question: "How do we process your information?",
            answer: "We use your information to provide and manage accounts, enable user communications, maintain platform functionality, and protect our services."
        },
        {
            icon: Eye,
            question: "When do we share personal information?",
            answer: "Certain profile and gameplay information may be visible to other users. Other sharing may occur in specific circumstances described in this notice."
        },
        {
            icon: LockKeyhole,
            question: "How do we keep your information safe?",
            answer: "We use technical and organizational security measures designed to protect your information, although no system can be guaranteed to be completely secure."
        },
        {
            icon: FileText,
            question: "What are your privacy rights?",
            answer: "Depending on applicable law, you may be able to access, correct, or request deletion of your personal information."
        }
    ];

    const PolicySection = ({ number, title, children }) => {
        return (
            <section
                id={`section-${number}`}
                className="scroll-mt-8 py-7 sm:py-9 border-b border-border_color/60 last:border-0"
            >
                <div className="flex items-start gap-3 sm:gap-4 mb-5">
                    <span className="shrink-0 w-9 h-9 rounded-lg bg-golden/15 text-golden flex items-center justify-center font-bold text-sm">
                        {String(number).padStart(2, "0")}
                    </span>

                    <h2 className="text-lg sm:text-xl font-bold leading-snug pt-1">
                        {title}
                    </h2>
                </div>

                <div className="pl-0 sm:pl-[52px] space-y-4 text-text_secondary text-sm sm:text-[15px] leading-7">
                    {children}
                </div>
            </section>
        );
    }

    const PolicyText = ({ children }) => {
        return <p>{children}</p>;
    }

    const InShort = ({ children }) => {
        return (
            <div className="border-l-[3px] border-golden bg-[#16233e85] rounded-r-lg p-4">
                <p className="text-golden font-bold text-xs uppercase tracking-wider mb-1">
                    In short
                </p>
                <p className="text-text_primary text-sm leading-6">
                    {children}
                </p>
            </div>
        );
    }

    const PolicyList = ({ items }) => {
        return (
            <ul className="space-y-2 list-disc pl-5 marker:text-golden">
                {items.map((item, index) => (
                    <li key={index}>{item}</li>
                ))}
            </ul>
        );
    }

    return (
        <div className="w-[92%] max-w-5xl my-8 sm:my-12 bg-primary text-text_primary rounded-xl border border-border_color shadow-xl overflow-hidden">

            {/* Page introduction */}
            <div className="p-6 sm:p-10">
                <div className="flex items-center gap-2 text-golden text-xs sm:text-sm font-bold uppercase tracking-[3px] mb-4">
                    <ShieldCheck size={17} />
                    2Chess Privacy
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold">
                    Privacy Policy
                </h1>

                <div className="flex flex-wrap items-center gap-3 mt-4">
                    <span className="text-text_secondary text-xs sm:text-sm">
                        Last updated: November 09, 2026
                    </span>
                    <span className="w-1 h-1 rounded-full bg-golden" />
                    <span className="text-golden text-xs sm:text-sm font-medium">
                        Your privacy matters to us
                    </span>
                </div>

                <p className="text-text_secondary text-sm sm:text-base leading-7 mt-6 max-w-3xl">
                    This Privacy Notice for 2Chess ("we," "us," or "our")
                    describes how and why we might access, collect, store,
                    use, and/or share ("process") your personal information
                    when you use our services ("Services").
                </p>

                <p className="text-text_secondary text-sm sm:text-base leading-7 mt-4 max-w-3xl">
                    This includes when you visit our website at 2Chess.com
                    or engage with us in other related ways, including
                    marketing or events.
                </p>

                <div className="mt-6 p-4 sm:p-5 rounded-lg bg-[#16233e85] border border-border_color">
                    <p className="text-sm sm:text-base font-semibold mb-2">
                        Questions or concerns?
                    </p>
                    <p className="text-text_secondary text-sm leading-6">
                        Reading this Privacy Notice will help you understand
                        your privacy rights and choices. We are responsible
                        for making decisions about how your personal
                        information is processed.
                    </p>
                    <p className="text-text_secondary text-sm leading-6 mt-2">
                        If you do not agree with our policies and practices,
                        please do not use our Services. If you still have
                        questions or concerns, contact us at{" "}
                        <a
                            href="mailto:2chess.support@gmail.com"
                            className="text-golden hover:text-[#FFC300] font-semibold transition-colors"
                        >
                            2chess.support@gmail.com
                        </a>.
                    </p>
                </div>
            </div>

            <div className="border-t border-border_color" />

            {/* Key points */}
            <div className="p-6 sm:p-10">
                <div className="flex items-center gap-3 mb-2">
                    <ShieldCheck className="text-golden" size={22} />
                    <h2 className="text-xl sm:text-2xl font-bold">
                        Summary of Key Points
                    </h2>
                </div>

                <p className="text-text_secondary text-sm leading-6 mb-6">
                    This summary provides the key points from our Privacy
                    Notice. You can find more details in the corresponding
                    sections below.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {keyPoints.map((point) => {
                        const Icon = point.icon;

                        return (
                            <div
                                key={point.question}
                                className="flex items-start gap-3 p-4 rounded-lg bg-[#16233e85] border border-border_color/60"
                            >
                                <div className="shrink-0 w-9 h-9 rounded-lg bg-golden/15 flex items-center justify-center">
                                    <Icon size={19} className="text-golden" />
                                </div>

                                <div>
                                    <h3 className="text-sm font-bold mb-2">
                                        {point.question}
                                    </h3>
                                    <p className="text-text_secondary text-xs sm:text-sm leading-6">
                                        {point.answer}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <p className="text-text_secondary text-xs sm:text-sm leading-6 mt-5">
                    Want to learn more about what we do with your
                    information? Continue reading the full Privacy Notice
                    below.
                </p>
            </div>

            <div className="border-t border-border_color" />

            {/* Table of contents */}
            <div className="p-6 sm:p-10">
                <div className="flex items-center gap-3 mb-2">
                    <FileText size={22} className="text-golden" />
                    <h2 className="text-xl sm:text-2xl font-bold">
                        Table of Contents
                    </h2>
                </div>

                <p className="text-text_secondary text-sm mb-6">
                    Jump directly to any section of this Privacy Notice.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {contents.map((item, index) => (
                        <a
                            key={index}
                            href={`#section-${index + 1}`}
                            className="flex items-center gap-3 p-3 rounded-lg bg-[#16233e85] border border-border_color/50 hover:border-golden hover:bg-[#997E25]/10 transition-all group"
                        >
                            <span className="text-golden text-xs font-bold tabular-nums">
                                {String(index + 1).padStart(2, "0")}
                            </span>

                            <span className="text-text_secondary group-hover:text-text_primary text-xs sm:text-sm font-medium leading-5 flex-1 transition-colors">
                                {item}
                            </span>

                            <ChevronRight
                                size={15}
                                className="shrink-0 text-text_secondary group-hover:text-golden transition-colors"
                            />
                        </a>
                    ))}
                </div>
            </div>

            <div className="border-t border-border_color" />

            {/* Full policy */}
            <div className="px-6 sm:px-10">

                <PolicySection number={1} title="What Information Do We Collect?">
                    <InShort>
                        We collect personal information that you voluntarily
                        provide to us when you register, use our Services,
                        or contact us.
                    </InShort>

                    <h3 className="text-text_primary font-bold">
                        Personal information you disclose to us
                    </h3>

                    <PolicyText>
                        The personal information we collect depends on the
                        context of your interactions with our Services,
                        the choices you make, and the products and features
                        you use.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Personal Information Provided by You
                    </p>

                    <PolicyText>
                        The personal information we collect may include:
                    </PolicyText>

                    <PolicyList items={[
                        "Names",
                        "Email addresses",
                        "Usernames",
                        "Profile photos"
                    ]} />

                    <p className="text-text_primary font-semibold">
                        Sensitive Information
                    </p>

                    <PolicyText>
                        We do not process sensitive personal information.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Social Media Login Data
                    </p>

                    <PolicyText>
                        We may provide you with the option to register with
                        us using your existing social media account details,
                        such as Facebook, X, or another social media account.
                        If you choose to register this way, we will collect
                        certain profile information from that provider, as
                        described in the section "How Do We Handle Your
                        Social Logins?"
                    </PolicyText>

                    <PolicyText>
                        All personal information that you provide to us
                        must be true, complete, and accurate, and you must
                        notify us of any changes to such personal information.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Google API
                    </p>

                    <PolicyText>
                        Our use of information received from Google APIs
                        will adhere to the Google API Services User Data
                        Policy, including the Limited Use requirements.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Information collected from other sources
                    </p>

                    <InShort>
                        We may collect limited data from public databases,
                        marketing partners, social media platforms, and
                        other outside sources.
                    </InShort>

                    <PolicyText>
                        To enhance our ability to provide relevant marketing,
                        offers, and services and update our records, we may
                        obtain information about you from other sources,
                        such as public databases, joint marketing partners,
                        affiliate programs, data providers, social media
                        platforms, and other third parties.
                    </PolicyText>

                    <PolicyText>
                        This information may include mailing addresses,
                        job titles, email addresses, phone numbers, intent
                        data or user behavior data, IP addresses, social
                        media profiles, social media URLs, and custom
                        profiles, for purposes of targeted advertising
                        and event promotion.
                    </PolicyText>

                    <PolicyText>
                        If you interact with us on a social media platform
                        using your account, we may receive personal
                        information such as your name, email address,
                        and gender. Any personal information collected
                        depends on your social media account's privacy
                        settings. Their use of your information is not
                        governed by this Privacy Notice.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={2} title="How Do We Process Your Information?">
                    <InShort>
                        We process your information to provide, improve,
                        and administer our Services, communicate with you,
                        maintain security, prevent fraud, and comply with
                        applicable law. We may also process information
                        for other purposes with your consent.
                    </InShort>

                    <PolicyText>
                        We process your personal information for a variety
                        of reasons, depending on how you interact with
                        our Services, including:
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        To facilitate account creation and authentication
                    </p>

                    <PolicyText>
                        We may process your information so you can create
                        and log in to your account, as well as keep your
                        account in working order.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        To enable user-to-user communications
                    </p>

                    <PolicyText>
                        We may process your information if you choose to
                        use any of our offerings that allow communication
                        with another user.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={3} title="When and With Whom Do We Share Your Personal Information?">
                    <InShort>
                        We may share information in specific situations
                        described in this section and/or with specific
                        third parties.
                    </InShort>

                    <p className="text-text_primary font-semibold">
                        Business Transfers
                    </p>

                    <PolicyText>
                        We may share or transfer your information in
                        connection with, or during negotiations of,
                        any merger, sale of company assets, financing,
                        or acquisition of all or a portion of our business
                        to another company.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Other Users
                    </p>

                    <PolicyText>
                        When you share personal information, for example
                        by posting comments, contributions, or other
                        content to public areas of our Services, that
                        information may be viewed by all users and may
                        be publicly available outside our Services.
                    </PolicyText>

                    <PolicyText>
                        Other users may be able to view descriptions of
                        your activity, communicate with you within our
                        Services, and view your profile. If you register
                        through a social network, your contacts on that
                        network may also see your name, profile photo,
                        and descriptions of your activity.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={4} title="Do We Use Cookies and Other Tracking Technologies?">
                    <InShort>
                        We may use cookies and similar tracking technologies
                        to collect and store information when you interact
                        with our Services.
                    </InShort>

                    <PolicyText>
                        Some online tracking technologies help us maintain
                        the security of our Services and your account,
                        prevent crashes, fix bugs, save your preferences,
                        and assist with basic site functions.
                    </PolicyText>

                    <PolicyText>
                        We also permit third parties and service providers
                        to use online tracking technologies on our Services
                        for analytics and advertising, including to help
                        manage and display advertisements or tailor
                        advertisements to your interests. These technologies
                        may be used to provide advertising about products
                        and services that may appear on our Services or
                        other websites.
                    </PolicyText>

                    <PolicyText>
                        Specific information about how we use such
                        technologies and how you can refuse certain
                        cookies is set out in our Cookie Notice.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={5} title="How Do We Handle Your Social Logins?">
                    <InShort>
                        If you choose to register or log in using a
                        third-party social media account, we may have
                        access to certain information about you.
                    </InShort>

                    <PolicyText>
                        Our Services offer you the ability to register
                        and log in using third-party social media account
                        details, such as Facebook or X. When you choose
                        this option, we receive certain profile information
                        from your social media provider.
                    </PolicyText>

                    <PolicyText>
                        The information we receive may vary depending on
                        the provider, but will often include your name,
                        email address, friends list, profile picture,
                        and other information you choose to make public
                        on that platform.
                    </PolicyText>

                    <PolicyText>
                        We will use the information we receive only for
                        the purposes described in this Privacy Notice or
                        otherwise made clear to you on the relevant Services.
                    </PolicyText>

                    <PolicyText>
                        We do not control, and are not responsible for,
                        other uses of your personal information by your
                        third-party social media provider. We recommend
                        reviewing their privacy notice to understand
                        how they collect, use, and share your information
                        and how you can set your privacy preferences.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={6} title="How Long Do We Keep Your Information?">
                    <InShort>
                        We keep your information for as long as necessary
                        to fulfill the purposes outlined in this Privacy
                        Notice, unless a longer retention period is
                        required or permitted by law.
                    </InShort>

                    <PolicyText>
                        We will only keep your personal information for
                        as long as it is necessary for the purposes set
                        out in this Privacy Notice, unless a longer
                        retention period is required or permitted by law,
                        such as for tax, accounting, or other legal
                        requirements.
                    </PolicyText>

                    <PolicyText>
                        No purpose in this notice will require us to keep
                        your personal information for longer than the
                        period of time in which users have an account
                        with us.
                    </PolicyText>

                    <PolicyText>
                        When we have no ongoing legitimate business need
                        to process your personal information, we will
                        either delete or anonymize it. If this is not
                        possible, for example because information is
                        stored in backup archives, we will securely
                        store it and isolate it from further processing
                        until deletion is possible.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={7} title="How Do We Keep Your Information Safe?">
                    <InShort>
                        We aim to protect your personal information through
                        appropriate technical and organizational security
                        measures.
                    </InShort>

                    <PolicyText>
                        We have implemented reasonable technical and
                        organizational security measures designed to
                        protect the security of the personal information
                        we process.
                    </PolicyText>

                    <PolicyText>
                        However, despite our safeguards and efforts to
                        secure your information, no electronic transmission
                        over the Internet or information storage technology
                        can be guaranteed to be 100% secure.
                    </PolicyText>

                    <PolicyText>
                        We cannot promise or guarantee that hackers,
                        cybercriminals, or other unauthorized third parties
                        will not be able to defeat our security and
                        improperly collect, access, steal, or modify
                        your information.
                    </PolicyText>

                    <PolicyText>
                        Although we will do our best to protect your
                        personal information, transmission of personal
                        information to and from our Services is at your
                        own risk. You should only access the Services
                        within a secure environment.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={8} title="Do We Collect Information From Minors?">
                    <InShort>
                        We do not knowingly collect data from or market
                        to children under 18 years of age.
                    </InShort>

                    <PolicyText>
                        We do not knowingly collect or solicit data from,
                        or market to, children under 18 years of age,
                        nor do we knowingly sell such personal information.
                    </PolicyText>

                    <PolicyText>
                        By using the Services, you represent that you are
                        at least 18 or that you are the parent or guardian
                        of such a minor and consent to such minor
                        dependent's use of the Services.
                    </PolicyText>

                    <PolicyText>
                        If we learn that personal information from users
                        under 18 years of age has been collected, we will
                        deactivate the account and take reasonable measures
                        to promptly delete such data from our records.
                    </PolicyText>

                    <PolicyText>
                        If you become aware of any data we may have
                        collected from children under age 18, please
                        contact us at{" "}
                        <a
                            href="mailto:2chess.support@gmail.com"
                            className="text-golden hover:text-[#FFC300]"
                        >
                            2chess.support@gmail.com
                        </a>.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={9} title="What Are Your Privacy Rights?">
                    <InShort>
                        Depending on your country, province, or state
                        of residence, applicable privacy laws may give
                        you the right to review, change, or terminate
                        your account and exercise other rights regarding
                        your personal information.
                    </InShort>

                    <p className="text-text_primary font-semibold">
                        Withdrawing your consent
                    </p>

                    <PolicyText>
                        If we are relying on your consent to process
                        your personal information, you have the right
                        to withdraw your consent at any time. Consent
                        may be express or implied depending on applicable
                        law.
                    </PolicyText>

                    <PolicyText>
                        You can withdraw your consent by contacting us
                        using the contact details provided in this notice.
                        This will not affect the lawfulness of processing
                        carried out before the withdrawal or, where
                        permitted by law, processing based on other
                        lawful grounds.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Account Information
                    </p>

                    <PolicyText>
                        If you would like to review or change your
                        account information or terminate your account,
                        you can:
                    </PolicyText>

                    <PolicyList items={[
                        "Log in to your account settings and update your user account.",
                        "Contact us using the contact information provided in this notice."
                    ]} />

                    <PolicyText>
                        Upon your request to terminate your account,
                        we will deactivate or delete your account and
                        information from our active databases. However,
                        we may retain some information to prevent fraud,
                        troubleshoot problems, assist with investigations,
                        enforce our legal terms, and comply with
                        applicable legal requirements.
                    </PolicyText>

                    <p className="text-text_primary font-semibold">
                        Cookies and similar technologies
                    </p>

                    <PolicyText>
                        Most web browsers accept cookies by default.
                        You can usually configure your browser to remove
                        or reject cookies. If you choose to remove or
                        reject cookies, certain features or services
                        may be affected.
                    </PolicyText>

                    <PolicyText>
                        If you have questions or comments about your
                        privacy rights, email us at{" "}
                        <a
                            href="mailto:2chess.support@gmail.com"
                            className="text-golden hover:text-[#FFC300]"
                        >
                            2chess.support@gmail.com
                        </a>.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={10} title="Controls for Do-Not-Track Features">
                    <PolicyText>
                        Most web browsers and some mobile operating
                        systems and applications include a Do-Not-Track
                        ("DNT") feature or setting that you can activate
                        to signal your preference not to have your online
                        browsing activities monitored and collected.
                    </PolicyText>

                    <PolicyText>
                        At this stage, no uniform technology standard
                        for recognizing and implementing DNT signals
                        has been finalized. As such, we do not currently
                        respond to DNT browser signals or other mechanisms
                        that automatically communicate your choice not
                        to be tracked online.
                    </PolicyText>

                    <PolicyText>
                        If a standard for online tracking is adopted
                        that we must follow in the future, we will
                        inform you about that practice in a revised
                        version of this Privacy Notice.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={11} title="Chess Gameplay and Player Statistics">
                    <PolicyText>
                        Our platform collects and stores information
                        related to chess gameplay, including game history,
                        moves, match results, player ratings (Elo), wins,
                        losses, draws, and other gameplay statistics.
                    </PolicyText>

                    <PolicyText>
                        This information is used to provide and improve
                        platform functionality, maintain player rankings,
                        display profiles, and support fair gameplay.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={12} title="Account Security and Moderation">
                    <PolicyText>
                        We may process account activity and related
                        information to detect cheating, suspicious
                        behavior, abuse, violations of our Terms of
                        Service, and other activities that may compromise
                        the security or integrity of the platform.
                    </PolicyText>

                    <PolicyText>
                        This information may be used to investigate
                        violations and apply appropriate measures,
                        including temporary suspension or permanent
                        account termination.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={13} title="Third-Party Authentication Services">
                    <PolicyText>
                        Users may register or sign in using third-party
                        authentication providers, including Google
                        and 42 Intra.
                    </PolicyText>

                    <PolicyText>
                        When using these services, we may receive
                        certain information authorized by the user,
                        such as their email address, username, name,
                        and profile picture.
                    </PolicyText>

                    <PolicyText>
                        This information is used for account creation,
                        authentication, and profile management. The use
                        of third-party authentication is also subject
                        to the respective providers' privacy policies.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={14} title="Public Player Information">
                    <PolicyText>
                        Certain information may be visible to other
                        platform users, including usernames, profile
                        pictures, player ratings, game history, and
                        gameplay statistics.
                    </PolicyText>

                    <PolicyText>
                        Users should be aware that information displayed
                        publicly on their profiles may be viewed by
                        other users of the platform.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={15} title="Do We Make Updates to This Notice?">
                    <InShort>
                        Yes. We will update this notice as necessary
                        to stay compliant with relevant laws.
                    </InShort>

                    <PolicyText>
                        We may update this Privacy Notice from time
                        to time. The updated version will be indicated
                        by an updated "Revised" date at the top of
                        this Privacy Notice.
                    </PolicyText>

                    <PolicyText>
                        If we make material changes, we may notify
                        you by prominently posting a notice of those
                        changes or by directly sending you a notification.
                        We encourage you to review this Privacy Notice
                        frequently to stay informed about how we
                        protect your information.
                    </PolicyText>
                </PolicySection>

                <PolicySection number={16} title="How Can You Contact Us About This Notice?">
                    <PolicyText>
                        If you have questions or comments about this
                        notice, you may email us at{" "}
                        <a
                            href="mailto:2chess.support@gmail.com"
                            className="text-golden hover:text-[#FFC300]"
                        >
                            2chess.support@gmail.com
                        </a>{" "}
                    </PolicyText>
                </PolicySection>

                <PolicySection number={17} title="How Can You Review, Update, or Delete the Data We Collect From You?">
                    <PolicyText>
                        Based on the applicable laws of your country,
                        you may have the right to request access to
                        the personal information we collect from you,
                        details about how we have processed it,
                        correct inaccuracies, or delete your personal
                        information.
                    </PolicyText>

                    <PolicyText>
                        You may also have the right to withdraw your
                        consent to our processing of your personal
                        information. These rights may be limited
                        in some circumstances by applicable law.
                    </PolicyText>

                    <div className="rounded-lg border border-golden/40 bg-[#16233e85] p-5 mt-5">
                        <p className="text-text_primary font-semibold mb-2">
                            Want to access, update, or delete your data?
                        </p>

                        <p className="mb-4">
                            Contact our support team to submit a request
                            concerning your personal information.
                        </p>

                        <a
                            href="mailto:2chess.support@gmail.com"
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-golden hover:brightness-110 text-white text-sm font-bold transition-all"
                        >
                            <Mail size={17} />
                            Contact Support
                        </a>
                    </div>
                </PolicySection>
            </div>

            {/* Bottom note */}
            <div className="border-t border-border_color bg-[#16233e55] p-6 sm:p-8 text-center">
                <ShieldCheck
                    size={28}
                    className="text-golden mx-auto mb-3"
                />

                <h3 className="font-bold text-base sm:text-lg">
                    Your privacy matters.
                </h3>

                <p className="text-text_secondary text-xs sm:text-sm mt-2 leading-6">
                    Thank you for trusting 2Chess. We are committed
                    to handling your information responsibly.
                </p>

                <a
                    href="mailto:2chess.support@gmail.com"
                    className="inline-flex items-center gap-2 text-golden hover:text-[#FFC300] text-sm font-semibold mt-4 transition-colors"
                >
                    <Mail size={15} />
                    Contact our support team
                </a>
            </div>
        </div>
    );
}
