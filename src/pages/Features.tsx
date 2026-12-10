import {
    Camera,
    Brain,
    Package,
    BarChart3,
    ShieldCheck,
    RefreshCw
} from "lucide-react";

export default function Features() {
    const features = [
        {
            icon: Camera,
            title: "Live CCTV Monitoring",
            description: "Monitor retail shelves through connected CCTV cameras."
        },
        {
            icon: Brain,
            title: "AI Product Detection",
            description: "Detect products and identify empty shelf spaces using AI."
        },
        {
            icon: Package,
            title: "Inventory Management",
            description: "Manage product information and track stock availability."
        },
        {
            icon: BarChart3,
            title: "Analytics & Reports",
            description: "Generate reports and analyze inventory performance."
        },
        {
            icon: ShieldCheck,
            title: "Shelf Auditing",
            description: "Identify shelf mismatches and improve planogram compliance."
        },
        {
            icon: RefreshCw,
            title: "Warehouse Reconciliation",
            description: "Compare shelf inventory with warehouse stock records."
        }
    ];

    return (
        <div className="min-h-screen bg-slate-950 text-white px-8 py-16">

            <div className="max-w-6xl mx-auto">

                <p className="text-cyan-400 font-semibold mb-4">
                    WHAT WE OFFER
                </p>

                <h1 className="text-4xl md:text-5xl font-bold mb-5">
                    Powerful <span className="text-cyan-400">Features</span>
                </h1>

                <p className="text-slate-400 text-lg mb-12 max-w-2xl">
                    AegisVision combines artificial intelligence,
                    computer vision and inventory management
                    to make retail operations smarter.
                </p>

                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-7">

                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="bg-slate-900 border border-slate-800 p-8 rounded-2xl hover:border-cyan-500 transition"
                        >
                            <feature.icon
                                size={40}
                                className="text-cyan-400 mb-6"
                            />

                            <h2 className="text-xl font-bold mb-3">
                                {feature.title}
                            </h2>

                            <p className="text-slate-400 leading-7">
                                {feature.description}
                            </p>
                        </div>
                    ))}

                </div>

            </div>
        </div>
    );
}