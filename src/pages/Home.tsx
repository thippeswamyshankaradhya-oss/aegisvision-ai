import { ArrowRight, ShieldCheck, Camera, Package, BarChart3 } from "lucide-react";

export default function Home({
    onGetStarted,
    onNavigate
}: {
    onGetStarted: () => void;
    onNavigate: (page: 'home' | 'about' | 'features' | 'contact') => void;
}) {
    return (
        <div className="min-h-screen bg-slate-950 text-white">

            {/* Navigation */}
            <nav className="flex items-center justify-between px-8 py-6 border-b border-slate-800">
                <h1 className="text-2xl font-bold text-cyan-400">
                    AegisVision
                </h1>

                <div className="hidden md:flex gap-8 text-slate-300">
                    <button onClick={() => onNavigate('home')} className="hover:text-cyan-400">Home</button>
                    <button onClick={() => onNavigate('about')} className="hover:text-cyan-400">About</button>
                    <button onClick={() => onNavigate('features')} className="hover:text-cyan-400">Features</button>
                    <button onClick={() => onNavigate('contact')} className="hover:text-cyan-400">Contact</button>
                </div>

                <button
                    onClick={() => onNavigate('features')}
                    className="mt-9 bg-cyan-500 text-slate-950 px-7 py-3 rounded-lg font-bold inline-flex items-center gap-2"
                >
                    Explore Features <ArrowRight size={20} />
                </button>
            </nav>

            {/* Hero Section */}
            <section id="home" className="px-8 py-28 text-center">
                <p className="text-cyan-400 font-semibold mb-4">
                    AI-POWERED SMART INVENTORY MANAGEMENT
                </p>

                <h2 className="text-4xl md:text-6xl font-bold max-w-4xl mx-auto leading-tight">
                    Intelligent Shelf Monitoring with
                    <span className="text-cyan-400"> Artificial Intelligence</span>
                </h2>

                <p className="text-slate-400 max-w-2xl mx-auto mt-6 text-lg">
                    AegisVision uses AI and CCTV monitoring to detect products,
                    identify empty shelves, and improve inventory management.
                </p>

                <button className="mt-9 bg-cyan-500 text-slate-950 px-7 py-3 rounded-lg font-bold inline-flex items-center gap-2">
                    Explore Features <ArrowRight size={20} />
                </button>
            </section>

            {/* Features */}
            <section id="features" className="px-8 py-16 bg-slate-900">
                <h2 className="text-3xl font-bold text-center mb-12">
                    Our Key Features
                </h2>

                <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">

                    {[
                        { icon: Camera, title: "CCTV Monitoring", desc: "Monitor store shelves in real time." },
                        { icon: ShieldCheck, title: "AI Detection", desc: "Identify products and empty shelves." },
                        { icon: Package, title: "Inventory Management", desc: "Track stock and product availability." },
                        { icon: BarChart3, title: "Analytics", desc: "Generate inventory reports and insights." }
                    ].map((item, index) => (
                        <div key={index} className="bg-slate-800 p-7 rounded-xl border border-slate-700">
                            <item.icon size={35} className="text-cyan-400 mb-5" />
                            <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                            <p className="text-slate-400">{item.desc}</p>
                        </div>
                    ))}

                </div>
            </section>

            {/* About */}
            <section id="about" className="px-8 py-20 text-center">
                <h2 className="text-3xl font-bold mb-6">About AegisVision</h2>
                <p className="max-w-3xl mx-auto text-slate-400 leading-8">
                    AegisVision is an intelligent shelf auditing and warehouse
                    reconciliation platform. It combines computer vision,
                    AI-based product detection and inventory analytics to
                    improve retail operations and reduce stock errors.
                </p>
            </section>

            {/* Contact */}
            <footer id="contact" className="border-t border-slate-800 px-8 py-10 text-center">
                <h2 className="text-xl font-bold text-cyan-400 mb-3">AegisVision</h2>
                <p className="text-slate-400">AI Shelf Inventory & Warehouse Reconciliation</p>
                <p className="text-slate-500 mt-5">© 2026 AegisVision. All rights reserved.</p>
            </footer>

        </div>
    );
}