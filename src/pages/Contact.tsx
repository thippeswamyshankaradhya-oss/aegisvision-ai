import { Mail, MapPin, Phone } from "lucide-react";

export default function Contact() {
    return (
        <div className="min-h-screen bg-slate-950 text-white px-8 py-16">

            <div className="max-w-5xl mx-auto">

                <p className="text-cyan-400 font-semibold mb-4">
                    GET IN TOUCH
                </p>

                <h1 className="text-4xl md:text-5xl font-bold mb-6">
                    Contact <span className="text-cyan-400">Us</span>
                </h1>

                <p className="text-slate-400 text-lg mb-12">
                    Have questions about AegisVision? Contact us to learn
                    more about our AI-powered shelf inventory system.
                </p>

                <div className="grid md:grid-cols-3 gap-6">

                    <div className="bg-slate-900 border border-slate-800 p-7 rounded-xl">
                        <Mail className="text-cyan-400 mb-4" size={35} />
                        <h2 className="text-xl font-bold mb-2">Email</h2>
                        <p className="text-slate-400">Contact our project team.</p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-7 rounded-xl">
                        <Phone className="text-cyan-400 mb-4" size={35} />
                        <h2 className="text-xl font-bold mb-2">Phone</h2>
                        <p className="text-slate-400">Connect with our team.</p>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 p-7 rounded-xl">
                        <MapPin className="text-cyan-400 mb-4" size={35} />
                        <h2 className="text-xl font-bold mb-2">Location</h2>
                        <p className="text-slate-400">India</p>
                    </div>

                </div>

            </div>
        </div>
    );
}