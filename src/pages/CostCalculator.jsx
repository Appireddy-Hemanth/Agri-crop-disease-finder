import { useState, useMemo } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Calculator, Plus, Minus, Store, Download, IndianRupee, Leaf, ShoppingCart } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../hooks/useLanguage';
import GlassCard from '../components/GlassCard';
import {
    getProducts, getRecommendedProducts, calculateCost,
    compareStorePrices, saveEstimate,
} from '../services/costCalculatorService';

export default function CostCalculator() {
    const { isDark } = useTheme();
    const { t } = useLanguage();
    const [area, setArea] = useState(1);
    const [areaUnit, setAreaUnit] = useState('acre'); // acre or hectare
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [activeTab, setActiveTab] = useState('pesticides');
    const [diseaseFilter, setDiseaseFilter] = useState('');
    const [showStores, setShowStores] = useState(false);
    const [savedMsg, setSavedMsg] = useState('');

    const products = useMemo(() => getProducts(), []);

    const recommended = useMemo(() =>
        diseaseFilter ? getRecommendedProducts(diseaseFilter) : null
        , [diseaseFilter]);

    const areaInAcres = areaUnit === 'hectare' ? area * 2.471 : area;

    const displayProducts = useMemo(() => {
        if (recommended) {
            return activeTab === 'pesticides' ? recommended.pesticides : recommended.fertilizers;
        }
        return activeTab === 'pesticides' ? products.pesticides : products.fertilizers;
    }, [activeTab, products, recommended]);

    const estimate = useMemo(() =>
        selectedProducts.length > 0 ? calculateCost(selectedProducts, areaInAcres) : null
        , [selectedProducts, areaInAcres]);

    const storeComparison = useMemo(() =>
        showStores && selectedProducts.length > 0 ? compareStorePrices(selectedProducts, areaInAcres) : []
        , [showStores, selectedProducts, areaInAcres]);

    const toggleProduct = (product) => {
        setSelectedProducts(prev => {
            const exists = prev.find(p => p.id === product.id);
            if (exists) return prev.filter(p => p.id !== product.id);
            return [...prev, product];
        });
    };

    const isSelected = (id) => selectedProducts.some(p => p.id === id);

    const handleSave = () => {
        if (!estimate) return;
        saveEstimate({
            items: estimate.items.map(i => ({ name: i.name, quantity: i.quantity, totalCost: i.totalCost })),
            grandTotal: estimate.grandTotal,
            areaInAcres: estimate.areaInAcres,
            disease: diseaseFilter || 'General',
        });
        setSavedMsg('Estimate saved!');
        setTimeout(() => setSavedMsg(''), 2000);
    };

    return (
        <div className="space-y-4 sm:space-y-6">
            {/* Header */}
            <div>
                <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {t('costCalculator') || 'Treatment Cost Calculator'}
                </h1>
                <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Estimate pesticide & fertilizer costs for your field
                </p>
            </div>

            {/* Area Input + Disease Filter */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <GlassCard>
                    <label className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Field Area</label>
                    <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => setArea(Math.max(0.5, area - 0.5))} className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <Minus size={14} />
                        </button>
                        <input
                            type="number" min="0.5" step="0.5" value={area}
                            onChange={e => setArea(Math.max(0.5, Number(e.target.value)))}
                            className={`w-20 text-center text-lg font-bold rounded-lg py-1 outline-none ${isDark ? 'bg-white/5 text-white' : 'bg-gray-50 text-gray-900'}`}
                        />
                        <button onClick={() => setArea(area + 0.5)} className={`w-8 h-8 rounded-lg flex items-center justify-center ${isDark ? 'bg-white/10 text-white' : 'bg-gray-100 text-gray-600'}`}>
                            <Plus size={14} />
                        </button>
                        <select value={areaUnit} onChange={e => setAreaUnit(e.target.value)}
                            className={`text-sm rounded-lg px-2 py-1.5 outline-none ${isDark ? 'bg-white/10 text-white' : 'bg-gray-50 text-gray-700'}`}>
                            <option value="acre">Acres</option>
                            <option value="hectare">Hectares</option>
                        </select>
                    </div>
                </GlassCard>

                <GlassCard>
                    <label className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Disease (Optional)</label>
                    <input
                        type="text" placeholder="e.g., Late Blight, Rust..."
                        value={diseaseFilter} onChange={e => setDiseaseFilter(e.target.value)}
                        className={`w-full mt-2 px-3 py-2 rounded-lg text-sm outline-none ${isDark ? 'bg-white/5 border border-white/10 text-white placeholder:text-gray-600' : 'bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400'}`}
                    />
                    {diseaseFilter && (
                        <p className={`text-[10px] mt-1 ${isDark ? 'text-green-400' : 'text-green-600'}`}>
                            Showing recommended products for &quot;{diseaseFilter}&quot;
                        </p>
                    )}
                </GlassCard>

                <GlassCard>
                    <label className={`text-xs font-semibold ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Selected Products</label>
                    <div className="flex items-center gap-2 mt-2">
                        <ShoppingCart size={20} className="text-primary" />
                        <span className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{selectedProducts.length}</span>
                    </div>
                    {estimate && (
                        <p className={`text-sm font-semibold mt-1 text-primary`}>
                            Total: ₹{estimate.grandTotal.toLocaleString('en-IN')}
                        </p>
                    )}
                </GlassCard>
            </div>

            {/* Tabs */}
            <div className="flex gap-2">
                {['pesticides', 'fertilizers'].map(tab => (
                    <button key={tab} onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${activeTab === tab
                            ? 'bg-primary/15 text-primary border border-primary/30'
                            : isDark ? 'bg-white/5 text-gray-400' : 'bg-gray-50 text-gray-500'
                        }`}>
                        {tab === 'pesticides' ? '🧪 Pesticides' : '🌿 Fertilizers'}
                    </button>
                ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {displayProducts.map((product, idx) => (
                    <motion.div key={product.id}
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.03 }}>
                        <GlassCard hover>
                            <button className="w-full text-left" onClick={() => toggleProduct(product)}>
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex-1 min-w-0">
                                        <h3 className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{product.name}</h3>
                                        <p className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{product.brand} · {product.category}</p>
                                    </div>
                                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors ${isSelected(product.id)
                                        ? 'bg-primary border-primary text-white'
                                        : isDark ? 'border-white/20' : 'border-gray-300'
                                    }`}>
                                        {isSelected(product.id) && <span className="text-xs">✓</span>}
                                    </div>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                        ₹{product.pricePerUnit}/{product.unit}
                                    </span>
                                    <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                        {product.dosagePerAcre} {product.unit}/acre
                                    </span>
                                </div>
                                {product.targetDiseases && (
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {product.targetDiseases.slice(0, 3).map(d => (
                                            <span key={d} className={`text-[9px] px-1.5 py-0.5 rounded-full ${isDark ? 'bg-white/5 text-gray-500' : 'bg-gray-50 text-gray-400'}`}>{d}</span>
                                        ))}
                                    </div>
                                )}
                                {product.useCase && (
                                    <p className={`text-[9px] mt-2 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{product.useCase}</p>
                                )}
                            </button>
                        </GlassCard>
                    </motion.div>
                ))}
            </div>

            {/* Cost Estimate */}
            {estimate && (
                <GlassCard>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className={`font-bold text-lg flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            <Calculator size={20} className="text-primary" /> Cost Estimate
                        </h3>
                        <div className="flex gap-2">
                            <button onClick={() => setShowStores(!showStores)}
                                className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 transition-colors ${showStores ? 'bg-primary/15 text-primary' : isDark ? 'bg-white/10 text-gray-400' : 'bg-gray-100 text-gray-500'}`}>
                                <Store size={12} /> Store Prices
                            </button>
                            <button onClick={handleSave}
                                className="text-xs px-3 py-1.5 rounded-lg bg-primary/15 text-primary flex items-center gap-1">
                                <Download size={12} /> {savedMsg || 'Save'}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        {estimate.items.map(item => (
                            <div key={item.id} className={`flex items-center justify-between px-3 py-2 rounded-lg ${isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                <div>
                                    <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>{item.name}</span>
                                    <span className={`text-[10px] ml-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                        {item.quantity} {item.unit} × ₹{item.pricePerUnit}
                                    </span>
                                </div>
                                <span className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                    ₹{item.totalCost.toLocaleString('en-IN')}
                                </span>
                            </div>
                        ))}

                        <div className={`flex items-center justify-between px-3 py-3 rounded-lg mt-2 ${isDark ? 'bg-primary/10' : 'bg-green-50'}`}>
                            <span className="text-sm font-bold text-primary flex items-center gap-1">
                                <IndianRupee size={14} /> Total for {estimate.areaInAcres.toFixed(1)} acres
                            </span>
                            <span className="text-lg font-bold text-primary">
                                ₹{estimate.grandTotal.toLocaleString('en-IN')}
                            </span>
                        </div>
                    </div>
                </GlassCard>
            )}

            {/* Store Comparison */}
            {showStores && storeComparison.length > 0 && (
                <GlassCard>
                    <h3 className={`font-bold text-sm mb-3 flex items-center gap-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                        <Store size={16} className="text-primary" /> Nearby Store Comparison
                    </h3>
                    <div className="space-y-2">
                        {storeComparison.map((store, i) => (
                            <div key={store.id} className={`flex items-center justify-between px-3 py-2.5 rounded-lg ${i === 0 ? isDark ? 'bg-green-500/10 border border-green-500/20' : 'bg-green-50 border border-green-200' : isDark ? 'bg-white/5' : 'bg-gray-50'}`}>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-800'}`}>{store.name}</span>
                                        {i === 0 && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-500/20 text-green-500 font-bold">BEST PRICE</span>}
                                    </div>
                                    <span className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                                        {store.location} · {store.distance} · ⭐ {store.rating}
                                    </span>
                                </div>
                                <span className={`font-bold text-sm ${i === 0 ? 'text-green-500' : isDark ? 'text-white' : 'text-gray-800'}`}>
                                    ₹{store.grandTotal.toLocaleString('en-IN')}
                                </span>
                            </div>
                        ))}
                    </div>
                </GlassCard>
            )}
        </div>
    );
}
