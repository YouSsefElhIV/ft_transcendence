
import {
    Mail,
    LifeBuoy,
    UserRound,
    Bug,
    ShieldCheck,
    MessageCircle
} from "lucide-react";

const contactReasons = [
    {
        icon: LifeBuoy,
        title: "General Support",
        description:
            "Questions about the platform, its features, or how to use 2Chess."
    },
    {
        icon: UserRound,
        title: "Account Issues",
        description:
            "Login problems, account restrictions, password recovery, or other account-related concerns."
    },
    {
        icon: Bug,
        title: "Report a Problem",
        description:
            "Found a bug, experienced a technical issue, or noticed suspicious activity? Let us know."
    },
    {
        icon: ShieldCheck,
        title: "Privacy and Data Requests",
        description:
            "Questions about your personal information, privacy rights, or requests concerning your data."
    },
    {
        icon: MessageCircle,
        title: "Other Inquiries",
        description:
            "Any other questions, feedback, or suggestions regarding 2Chess."
    }
];

export default function Contact() {
    return (
        <div className="w-[92%] max-w-5xl my-8 sm:my-12 bg-primary text-text_primary rounded-xl border border-border_color shadow-xl overflow-hidden">

            {/* Title */}
            <div className="p-6 sm:p-10">
                <span className="text-golden text-xs sm:text-sm font-bold uppercase tracking-[3px]">
                    2Chess Support
                </span>

                <h1 className="text-3xl sm:text-4xl font-extrabold mt-3">
                    Contact Us
                </h1>

                <p className="text-text_secondary text-sm sm:text-base leading-relaxed mt-4 max-w-2xl">
                    Have a question, encountered a problem, or need assistance
                    with your account? We're here to help. Choose the most
                    appropriate category below to get started.
                </p>
            </div>

            <div className="border-t border-border_color" />

            {/* Contact categories */}
            <div className="p-6 sm:p-10">
                <h2 className="text-lg sm:text-xl font-bold mb-5">
                    How can we help you?
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {contactReasons.map((reason) => {
                        const Icon = reason.icon;

                        return (
                            <div
                                key={reason.title}
                                className="flex items-start gap-4 p-4 sm:p-5 rounded-lg bg-[#16233e85] border border-border_color hover:border-golden transition-colors duration-200"
                            >
                                <div className="shrink-0 w-10 h-10 rounded-lg bg-golden/15 flex items-center justify-center">
                                    <Icon size={21} className="text-golden" />
                                </div>

                                <div>
                                    <h3 className="font-bold text-sm sm:text-base mb-2">
                                        {reason.title}
                                    </h3>

                                    <p className="text-text_secondary text-xs sm:text-sm leading-relaxed">
                                        {reason.description}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="border-t border-border_color" />

            {/* Email section */}
            <div className="p-6 sm:p-10">
                <div className="rounded-xl border border-golden/40 bg-[#16233e85] p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">

                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 shrink-0 rounded-lg bg-golden/15 flex items-center justify-center">
                            <Mail size={24} className="text-golden" />
                        </div>

                        <div>
                            <h2 className="font-bold text-lg">
                                Get in touch
                            </h2>

                            <p className="text-text_secondary text-xs sm:text-sm mt-1">
                                We'd love to hear from you.
                            </p>

                            <a
                                href="mailto:2chess.support@gmail.com"
                                className="text-golden hover:text-[#FFC300] text-sm font-semibold mt-2 inline-block transition-colors"
                            >
                                2chess.support@gmail.com
                            </a>
                        </div>
                    </div>

                    <a
                        href="mailto:2chess.support@gmail.com"
                        className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-golden hover:brightness-110 text-white text-sm font-bold transition-all"
                    >
                        <Mail size={17} />
                        Email Support
                    </a>
                </div>

                <p className="text-text_secondary text-xs sm:text-sm text-center mt-6 leading-relaxed">
                    We aim to respond to inquiries as soon as reasonably possible.
                    <br />
                    Thank you for being part of 2Chess!
                </p>
            </div>
        </div>
    );
}
