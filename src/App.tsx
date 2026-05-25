import React, { useEffect, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { 
  Instagram, 
  ChevronRight, 
  ArrowRight, 
  Menu,
  X,
  Phone,
  Share2,
  Check
} from "lucide-react";

// @ts-ignore
import srvImgLocal1 from "./assets/images/nail_semipermanente_1779720001224.png";
// @ts-ignore
import srvImgLocal2 from "./assets/images/nail_capping_1779720019260.png";
// @ts-ignore
import srvImgLocal3 from "./assets/images/nail_soft_gel_1779720037146.png";

// Types
interface PortfolioItem {
  id: string | number;
  title: string;
  category: string;
  image: string;
}

interface AppData {
  brandName: string;
  whatsapp: string;
  instagram: string;
  portfolio: PortfolioItem[];
  loading: boolean;
}

const DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: "default-1",
    title: "Esmaltado Semipermanente Nude",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-2",
    title: "Capping Gel Minimalista",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1632345031435-8797b2d58045?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-3",
    title: "Soft Gel Pastel Premium",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-4",
    title: "Esculpidas Polygel de Vanguardia",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-5",
    title: "Nail Art Diseño Exclusivo",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1629191834213-9a3d4fba73eb?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-6",
    title: "Facial Flow Ritual",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-7",
    title: "Facial Glow Premium",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-8",
    title: "Facial Anti Age Pro",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-9",
    title: "Tratamiento Regenerador Premium",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: "default-10",
    title: "Detalles Nail Art Especial",
    category: "GALERIA",
    image: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?auto=format&fit=crop&q=80&w=800"
  }
];

// --- Hooks ---

const useAppData = () => {
  const [data, setData] = useState<AppData>({
    brandName: "MOON",
    whatsapp: "543517716493",
    instagram: "",
    portfolio: DEFAULT_PORTFOLIO,
    loading: true
  });

  useEffect(() => {
    const fetchData = async () => {
      let currentBrandName = "MOON";
      let currentWhatsapp = "543517716493";
      let currentInstagram = "";
      let parsedPortfolio = [...DEFAULT_PORTFOLIO];

      // 1. Try to fetch brand and contact from sheet
      try {
        let sheetCsv = "";
        // First try the local proxy to bypass CORS
        try {
          const sheetRes = await fetch("/api/sheet-data");
          if (sheetRes.ok) {
            sheetCsv = await sheetRes.text();
          }
        } catch (err) {
          console.warn("Local sheet proxy failed, trying direct spreadsheet URL");
        }

        // If local proxy failed or returned bad result, try direct spreadsheet fetch
        if (!sheetCsv) {
          const directRes = await fetch("https://docs.google.com/spreadsheets/d/1Sv2c3uMyGhhKEU6yQN8bHNIdvOcqzlflP9Fc8NAFVsU/gviz/tq?tqx=out:csv&sheet=DATOS");
          if (directRes.ok) {
            sheetCsv = await directRes.text();
          }
        }

        if (sheetCsv) {
          const rows = sheetCsv.split("\n").map(r => r.split(",").map(c => c.replace(/"/g, '')));
          currentWhatsapp = rows.find(r => r[0] === "WHATSAPP")?.[1] || currentWhatsapp;
          const instagramRow = rows.find(r => r[0] && (r[0].toUpperCase() === "INSTAGRAM" || r[0].toUpperCase() === "IG"));
          if (instagramRow) {
            currentInstagram = instagramRow.slice(1).find(cell => cell.trim() !== "") || currentInstagram;
          }
          const loadedBrand = rows[0]?.[4]?.trim() || rows[0]?.[2]?.trim() || currentBrandName;
          currentBrandName = loadedBrand.replace(/MOOM/gi, "MOON");
        }
      } catch (err) {
        console.error("Sheet fetch error:", err);
      }

      // 2. Try to fetch portfolio from Apps Script
      try {
        let portfolioData = null;
        // First try the local proxy to bypass CORS
        try {
          const portfolioRes = await fetch("/api/portfolio-data");
          if (portfolioRes.ok) {
            portfolioData = await portfolioRes.json();
          }
        } catch (err) {
          console.warn("Local portfolio proxy failed, trying direct Apps Script URL");
        }

        // If local proxy failed, try direct fetch
        if (!portfolioData) {
          const directRes = await fetch("https://script.google.com/macros/s/AKfycbx_aK7Gr8Nm7wHNmsT6CeQWOOLHA18n_UWpsNpHZOvC8kFjvVpk0S1sed3Z_MQm7nkFqA/exec");
          if (directRes.ok) {
            portfolioData = await directRes.json();
          }
        }

        if (portfolioData) {
          if (Array.isArray(portfolioData)) {
            parsedPortfolio = portfolioData;
          } else if (portfolioData && portfolioData.items) {
            parsedPortfolio = portfolioData.items;
          }
        }
      } catch (err) {
        console.error("Data fetch error, using fallback portfolio:", err);
      }

      // 3. Save final data and stop load screen
      setData({
        brandName: currentBrandName,
        whatsapp: currentWhatsapp,
        instagram: currentInstagram,
        portfolio: parsedPortfolio && parsedPortfolio.length > 0 ? parsedPortfolio : DEFAULT_PORTFOLIO,
        loading: false
      });
    };
    fetchData();
  }, []);

  return {
    ...data,
    whatsappLink: `https://wa.me/${(data.whatsapp || "543517716493").replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`¡Hola! 💍 Me gustaría agendar una cita para mis uñas y vivir la experiencia ${data.brandName} 💅✨`)}`
  };
};

// --- Components ---

const getInstagramUrl = (handleOrUrl: string) => {
  // Hardcoded for moon.beautysalon28 as requested
  if (!handleOrUrl || handleOrUrl.toLowerCase().includes("moon.beautysalon28")) {
    return "https://www.instagram.com/moon.beautysalon28?utm_source=qr&igsh=ejM3NXlzMTlxb2ty";
  }
  const clean = handleOrUrl.trim().toLowerCase();
  
  if (clean.includes('instagram.com/')) {
    if (clean.startsWith('http')) return clean;
    return `https://${clean}`;
  }
  
  return `https://www.instagram.com/${clean.replace('@', '')}/`;
};

const ImageModal = ({ src, onClose }: { src: string; onClose: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    onClick={onClose}
    className="fixed inset-0 z-[100] bg-white/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12 cursor-zoom-out"
  >
    <motion.div 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0.9, opacity: 0 }}
      className="relative max-w-5xl w-full h-full flex items-center justify-center"
    >
      <img src={src} className="max-w-full max-h-full object-contain shadow-2xl" alt="Full view" />
      <button 
        onClick={onClose}
        className="absolute top-0 right-0 p-4 text-black hover:opacity-50 transition-opacity"
      >
        <X size={32} strokeWidth={1} />
      </button>
    </motion.div>
  </motion.div>
);

const Navbar = ({ brandName, whatsappLink }: { brandName: string; whatsappLink: string }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: brandName,
          text: `Descubre los servicios de ${brandName}.`,
          url: window.location.href,
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-700 ${scrolled ? "bg-white/90 backdrop-blur-xl py-4 shadow-sm border-b border-black/5" : "bg-transparent py-10"}`}>
      <div className="max-w-7xl mx-auto px-8 flex justify-between items-center">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`text-2xl font-serif tracking-[0.3em] font-light uppercase ${scrolled ? "text-black" : "text-black md:text-black"}`}
        >
          {brandName}<span className="italic opacity-50">.</span>
        </motion.div>

        {/* Desktop Menu */}
        <div className="hidden md:flex gap-12 items-center text-black">
          {["TRABAJOS", "SERVICIOS"].map((item) => (
            <a key={item} href={`#${item.toLowerCase()}`} className="text-[10px] tracking-[0.4em] uppercase font-semibold hover:text-black/50 transition-all">
              {item}
            </a>
          ))}
          <button 
            onClick={handleShare}
            className="flex items-center gap-2 text-[10px] tracking-[0.4em] uppercase font-semibold hover:text-black/50 transition-all"
          >
            {copied ? <Check size={14} className="text-green-500" /> : <Share2 size={14} />}
            {copied ? "COPIADO" : "COMPARTIR"}
          </button>
          <motion.a 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href={whatsappLink}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-black text-white px-8 py-3 rounded-none text-[10px] tracking-[0.3em] uppercase hover:bg-black/90 transition-all"
          >
            RESERVAR
          </motion.a>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex items-center gap-6 md:hidden">
          <button onClick={handleShare} className="text-black hover:opacity-50 transition-colors">
            {copied ? <Check strokeWidth={1} size={22} className="text-green-500" /> : <Share2 strokeWidth={1} size={22} />}
          </button>
          <button onClick={() => setIsOpen(!isOpen)} className={`text-black hover:opacity-50 transition-colors`}>
            {isOpen ? <X strokeWidth={1} size={28} /> : <Menu strokeWidth={1} size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-0 left-0 right-0 h-screen bg-white py-32 px-8 flex flex-col gap-12 items-center z-[-1] md:hidden"
          >
            {["TRABAJOS", "SERVICIOS"].map((item) => (
              <a 
                key={item} 
                href={`#${item.toLowerCase()}`} 
                onClick={() => setIsOpen(false)}
                className="text-2xl tracking-[0.4em] uppercase font-serif font-light text-black hover:italic transition-all"
              >
                {item}
              </a>
            ))}
            <a 
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-12 bg-black text-white px-16 py-5 rounded-none text-xs tracking-[0.4em] font-medium uppercase"
            >
              Contactar Ahora
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Hero = ({ brandName, whatsappLink }: { brandName: string; whatsappLink: string }) => {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 800], [0, 250]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0.4]);

  return (
    <header className="relative h-screen flex items-center justify-center overflow-hidden bg-[#fdfcfb]">
      <div className="relative z-10 text-center px-6 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className="inline-block mb-10 text-[10px] tracking-[0.6em] uppercase text-black/60 overflow-hidden">
            <motion.span 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{ delay: 0.5 }}
              className="block"
            >
              {brandName} • Estética & Manicuría
            </motion.span>
          </span>
          <h1 className="text-6xl md:text-[10vw] font-serif font-light leading-[0.9] mb-16 tracking-tighter uppercase text-black">
            Belleza <br />
            <motion.span 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.8, duration: 1.5 }}
              className="italic opacity-80"
            >
              sin límites
            </motion.span>
          </h1>
          <div className="flex flex-col md:flex-row gap-10 justify-center items-center">
            <motion.a
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black text-white px-12 py-6 text-xs tracking-[0.4em] font-bold uppercase shadow-2xl hover:bg-black/90 transition-all flex items-center gap-4"
            >
              SOLICITAR TURNO <ArrowRight size={14} />
            </motion.a>
          </div>
        </motion.div>
      </div>

      <motion.div 
        animate={{ y: [0, 15, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 text-black/20"
      >
        <div className="w-px h-16 md:h-20 bg-gradient-to-b from-black/20 to-transparent mx-auto" />
      </motion.div>
    </header>
  );
};

const StorySection = ({ brandName }: { brandName: string }) => (
  <section className="py-10 md:py-16 bg-[#fdfcfb] overflow-hidden">
    <div className="max-w-5xl mx-auto px-6 md:px-8">
      <div className="flex flex-col items-center text-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px" }}
          transition={{ duration: 1.2, delay: 0.1 }}
          className="max-w-3xl"
        >
          <span className="text-[10px] tracking-[0.6em] uppercase text-black/50 font-semibold block mb-6">Nuestra Filosofía</span>
          <h2 className="text-3xl md:text-6xl font-serif font-light leading-[1.1] text-black mb-8 md:mb-12">
            Donde la pasión <br />
            habita en el <span className="italic text-black/50">detalle</span>.
          </h2>
          <p className="text-black/80 font-light text-lg md:text-xl leading-relaxed mb-4 px-4">
            {brandName} nació de una búsqueda incansable por la perfección. Entendemos que tus manos son una extensión de tu personalidad; por eso, cada trazo, cada color y cada tratamiento está diseñado para ser una declaración de intenciones. No es solo estética, es un ritual de amor propio.
          </p>
        </motion.div>
      </div>
    </div>
  </section>
);

const RitualSection = ({ portfolio }: { portfolio: PortfolioItem[] }) => {
  const defaultImg1 = "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800";
  const defaultImg2 = "https://images.unsplash.com/photo-1522337660859-02fbefca4702?auto=format&fit=crop&q=80&w=800";
  const img1 = portfolio?.[0]?.image || defaultImg1;
  const img2 = portfolio?.[1]?.image || defaultImg2;

  return (
  <section className="py-10 md:py-20 bg-white overflow-hidden relative">
    <div className="max-w-7xl mx-auto px-6 md:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px" }}
          transition={{ duration: 1 }}
          className="flex flex-col text-center lg:text-left"
        >
          <span className="text-[10px] tracking-[0.8em] uppercase text-black/50 block mb-6 md:mb-10 font-bold">El Ritual</span>
          <h2 className="text-4xl md:text-7xl font-serif font-light leading-[1.1] text-black mb-8 uppercase tracking-tight">
            Pausa. <span className="italic text-black/40">Siente.</span> Eleva.
          </h2>
          <div className="space-y-6 text-black/70 text-base md:text-lg font-light leading-relaxed max-w-lg mx-auto lg:mx-0">
            <p>
              En un mundo que nunca se detiene, ofrecemos un refugio de calma. Nuestra atmósfera está diseñada para que el tiempo se desvanezca, permitiéndote conectar con tu mejor versión.
            </p>
            <p>
              Utilizamos productos y técnicas que respetan la salud natural de tus uñas, logrando un equilibrio perfecto entre durabilidad y elegancia natural.
            </p>
          </div>
        </motion.div>
        
        <div className="grid grid-cols-2 gap-4 h-full items-center mt-6 lg:mt-0">
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px" }}
            transition={{ duration: 1 }}
            className="pt-8 md:pt-16"
          >
            <img 
              src={img1} 
              className="w-full aspect-[4/5] object-cover shadow-xl grayscale hover:grayscale-0 transition-all duration-1000" 
              alt="Ritual detail 1" 
              referrerPolicy="no-referrer" 
            />
          </motion.div>
          <motion.div 
            initial={{ opacity: 0, y: -40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px" }}
            transition={{ duration: 1, delay: 0.2 }}
            className="pb-8 md:pb-16"
          >
            <img 
              src={img2} 
              className="w-full aspect-[4/5] object-cover shadow-xl grayscale hover:grayscale-0 transition-all duration-1000" 
              alt="Ritual detail 2" 
              referrerPolicy="no-referrer" 
            />
          </motion.div>
        </div>
      </div>
    </div>
  </section>
  );
};

const GallerySection = ({ portfolio, instagram }: { portfolio: PortfolioItem[]; instagram: string }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const galleryItems = portfolio.length > 5 ? portfolio.slice(5) : portfolio;

  return (
    <section id="trabajos" className="py-10 md:py-20 px-4 md:px-8 bg-white relative">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 md:mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-serif font-light tracking-tight uppercase text-black">
            Galería
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
          {galleryItems.map((item, index) => {
            const isLarge = index % 3 === 0;
            return (
              <motion.div 
                key={item.id}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "0px" }}
                transition={{ duration: 0.8, delay: index * 0.1, ease: "easeOut" }}
                onClick={() => setSelectedImage(item.image)}
                className={`relative group overflow-hidden bg-[#f9f9f9] cursor-zoom-in ${isLarge ? 'col-span-2 aspect-square md:aspect-[4/3]' : 'col-span-1 aspect-[4/5] md:aspect-square'}`}
              >
                <div className="w-full h-full absolute inset-0">
                  <img 
                    src={item.image} 
                    className="w-full h-full object-cover grayscale transition-all duration-1000 group-hover:grayscale-0 group-hover:scale-[1.10]" 
                    referrerPolicy="no-referrer" 
                    alt={item.title}
                  />
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-700 flex flex-col items-center justify-center p-4">
                  <span className="text-white text-[9px] md:text-[10px] tracking-[0.6em] uppercase font-bold opacity-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 text-center drop-shadow-md">
                    AMPLIAR
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
        <div className="mt-16 text-center max-w-lg mx-auto border-t border-black/5 pt-12">
          <p className="text-black/30 text-[9px] tracking-[0.5em] uppercase mb-6">Instagram</p>
          <div className="flex flex-col items-center gap-3 mb-8 text-black/85">
            <p className="text-sm md:text-base font-serif italic tracking-wide">Belleza, cosmética y cuidado personal</p>
            <p className="text-xs tracking-widest uppercase font-medium text-black/60 flex items-center gap-2">
              <span className="text-[11px]">📍</span> Córdoba, Capital
            </p>
            <p className="text-xs italic font-serif text-black/50 font-light mt-1">
              💫 La pasión es el inicio del éxito 💫
            </p>
          </div>
          <motion.a 
            whileHover={{ y: -5 }}
            href={getInstagramUrl(instagram)} 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center gap-6 text-[10px] tracking-[0.4em] uppercase font-bold text-black border-b border-black/20 pb-4 hover:border-black transition-all"
          >
            <Instagram size={14} /> Instagram Oficial
          </motion.a>
        </div>
      </div>
      
      <AnimatePresence>
        {selectedImage && (
          <ImageModal src={selectedImage} onClose={() => setSelectedImage(null)} />
        )}
      </AnimatePresence>
    </section>
  );
};

const ServiceCard = ({ 
  title, 
  price, 
  description, 
  image, 
  index, 
  whatsappLink,
  features,
  isFacial = false
}: { 
  title: string; 
  price: string; 
  description: string; 
  image: string; 
  index: number; 
  whatsappLink: string;
  features?: string[];
  isFacial?: boolean;
}) => {
  const containerVariants = isFacial ? {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1], // premium custom cubic ease out
        staggerChildren: 0.08,
        delayChildren: index * 0.12
      }
    }
  } : {};

  const childVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
  };

  const imageVariants = {
    hidden: { scale: 1.1, opacity: 0 },
    visible: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <motion.div 
      initial={isFacial ? "hidden" : { opacity: 0, y: 30 }}
      whileInView={isFacial ? "visible" : { opacity: 1, y: 0 }}
      variants={isFacial ? containerVariants : undefined}
      transition={isFacial ? undefined : { delay: index * 0.1 }}
      viewport={{ once: true, margin: isFacial ? "-40px" : undefined }}
      className="bg-white flex flex-col group border border-black/5 overflow-hidden h-full shadow-sm hover:shadow-md transition-shadow duration-500"
    >
      <div className="aspect-[16/10] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700 relative">
        {isFacial ? (
          <motion.img 
            variants={imageVariants}
            src={image} 
            alt={title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
            referrerPolicy="no-referrer"
          />
        ) : (
          <img 
            src={image} 
            alt={title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
            referrerPolicy="no-referrer"
          />
        )}
      </div>
      <div className="p-6 md:p-8 flex flex-col flex-grow">
        <motion.div 
          variants={isFacial ? childVariants : undefined}
          className="flex flex-col gap-2 mb-6"
        >
          <span className="text-[10px] tracking-[0.3em] font-bold text-stone-700 uppercase">{price}</span>
          <h3 className="text-2xl font-serif italic text-black">{title}</h3>
        </motion.div>
        
        {features && features.length > 0 ? (
          <ul className="text-xs text-neutral-900 font-semibold mb-8 md:mb-12 tracking-wide flex-grow space-y-2">
            {features.map((feature, fIdx) => (
              <motion.li 
                key={fIdx} 
                variants={isFacial ? childVariants : undefined}
                className="flex items-start gap-2"
              >
                <span className="text-[10px] text-amber-700 mt-1 font-bold">✨</span>
                <span className="leading-relaxed">{feature}</span>
              </motion.li>
            ))}
          </ul>
        ) : (
          <motion.p 
            variants={isFacial ? childVariants : undefined}
            className="text-sm text-neutral-900 leading-relaxed font-semibold mb-8 md:mb-12 tracking-wide flex-grow"
          >
            {description}
          </motion.p>
        )}
        
        <motion.div 
          variants={isFacial ? childVariants : undefined}
          className="grid grid-cols-2 gap-3 md:gap-4 mt-auto"
        >
          <motion.a 
            whileHover={{ backgroundColor: "rgba(0,0,0,0.05)" }}
            href={`${whatsappLink.split('?text=')[0]}?text=${encodeURIComponent(`¡Hola! 👋 Me gustaría hacer una consulta sobre el servicio de ${title}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-[9px] tracking-[0.3em] text-black font-semibold uppercase border border-black/10 py-4 transition-colors"
          >
            CONSULTAR
          </motion.a>
          <motion.a 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            href={`${whatsappLink.split('?text=')[0]}?text=${encodeURIComponent(`¡Hola! 👋 Quiero reservar un turno para el servicio de ${title}.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 text-[9px] tracking-[0.3em] text-white font-bold uppercase bg-black py-4 transition-all"
          >
            RESERVAR
          </motion.a>
        </motion.div>
      </div>
    </motion.div>
  );
};

const ServicesSection = ({ whatsappLink, portfolio }: { whatsappLink: string; portfolio: PortfolioItem[] }) => {
  const [activeCategory, setActiveCategory] = useState<"unas" | "faciales">("unas");

  const srvImg1 = srvImgLocal1; // semipermanente (uñas cortas)
  const srvImg2 = srvImgLocal2; // capping (uñas cortas)
  const srvImg3 = srvImgLocal3; // soft gel (uñas largas)
  const srvImg4 = "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800"; // esculpidas polygel (uñas largas)

  const facialImg1 = "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&q=80&w=800"; // facial flow (clean skincare / facial application)
  const facialImg2 = "https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&q=80&w=800"; // facial glow premium (clean cosmetic creams)
  const facialImg3 = "https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&q=80&w=800"; // facial anti age pro (coherent facial roller/massage treatment)

  return (
  <section id="servicios" className="py-10 md:py-20 bg-[#fdfcfb] relative">
    <div className="max-w-7xl mx-auto px-6 md:px-8">
      <div className="mb-10 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8">
        <div className="max-w-2xl">
          <h2 className="text-3xl md:text-6xl font-serif font-light tracking-tight uppercase text-black">¿Qué servicio me hago?</h2>
        </div>
        <div className="h-px bg-black/10 flex-grow hidden md:block mb-4 mx-8" />
      </div>

      {/* Category Tabs */}
      <div className="flex justify-center border-b border-black/10 mb-12">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveCategory("unas")}
            className={`py-4 text-[11px] tracking-[0.4em] uppercase font-bold relative transition-colors ${activeCategory === "unas" ? "text-black" : "text-black/40 hover:text-black/70"}`}
          >
            Uñas & Manicuría
            {activeCategory === "unas" && (
              <motion.div layoutId="activeTabBorder" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
          <button
            onClick={() => setActiveCategory("faciales")}
            className={`py-4 text-[11px] tracking-[0.4em] uppercase font-bold relative transition-colors ${activeCategory === "faciales" ? "text-black" : "text-black/40 hover:text-black/70"}`}
          >
            Tratamientos Faciales
            {activeCategory === "faciales" && (
              <motion.div layoutId="activeTabBorder" className="absolute bottom-0 left-0 right-0 h-0.5 bg-black" />
            )}
          </button>
        </div>
      </div>
      
      <AnimatePresence mode="wait">
        {activeCategory === "unas" ? (
          <motion.div 
            key="nails"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            <ServiceCard 
              index={0}
              whatsappLink={whatsappLink}
              image={srvImg1}
              title="Semipermanente" 
              price="Uñas Cortas"
              description="✨ Esmaltado de larga duración, con acabado brillante y resistente. Ideal para uñas fuertes."
            />
            <ServiceCard 
              index={1}
              whatsappLink={whatsappLink}
              image={srvImg2}
              title="Capping" 
              price="Uñas Cortas"
              description="✨ Aplicación de una capa fina de gel fortaleciendo la uña natural. Ideal para uñas débiles. Duración aproximadamente de 2 a 4 semanas."
            />
            <ServiceCard 
              index={2}
              whatsappLink={whatsappLink}
              image={srvImg3}
              title="Soft Gel" 
              price="Uñas Largas"
              description="✨ Extensión de uñas con tips premium que se adhieren delicadamente a tu uña natural."
            />
            <ServiceCard 
              index={3}
              whatsappLink={whatsappLink}
              image={srvImg4}
              title="Esculpidas Polygel" 
              price="Uñas Largas"
              description="✨ Se construye desde cero sobre tu uña natural, permitiendo crear el largo y forma exactos que tú quieras."
            />
          </motion.div>
        ) : (
          <motion.div 
            key="facials"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <ServiceCard 
              index={0}
              whatsappLink={whatsappLink}
              image={facialImg1}
              title="Facial Flow" 
              price="Ritual Premium"
              description=""
              features={[
                "Doble limpieza profunda",
                "Exfoliación suave",
                "Extracciones de comedones",
                "Aplicación de loción descongestiva",
                "Máscara hidratante ideal para tu piel",
                "Protector solar nutritivo"
              ]}
              isFacial={true}
            />
            <ServiceCard 
              index={1}
              whatsappLink={whatsappLink}
              image={facialImg2}
              title="Facial Glow Premium" 
              price="Luminosidad Élite"
              description=""
              features={[
                "Limpieza facial premium",
                "Exfoliación dermo-activa",
                "Extracciones de impurezas",
                "Loción ultra descongestiva",
                "Peeling de ácido ideal para tu tipo de piel",
                "Sérum concentrado hidratante",
                "Protector solar de amplio espectro"
              ]}
              isFacial={true}
            />
            <ServiceCard 
              index={2}
              whatsappLink={whatsappLink}
              image={facialImg3}
              title="Facial Anti Age Pro" 
              price="Rejuvenecimiento"
              description=""
              features={[
                "Limpieza revitalizante",
                "Exfoliación profunda",
                "Extracciones minuciosas",
                "Máscara altamente descongestiva",
                "Dermapen con activos personalizados",
                "Protector solar reparador"
              ]}
              isFacial={true}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  </section>
  );
};

const QuoteSection = () => (
  <section className="py-10 md:py-20 bg-[#fdfcfb] px-6 md:px-8 border-t border-black/5">
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px" }}
      transition={{ duration: 1 }}
      className="max-w-4xl mx-auto text-center"
    >
      <span className="text-[10px] tracking-[0.8em] uppercase text-black/50 block mb-6 md:mb-10">Esencia</span>
      <h2 className="text-3xl md:text-5xl font-serif italic font-light text-black leading-tight selection:bg-black selection:text-white">
        "La verdadera elegancia es la manifestación de <span className="not-italic">un alma cuidada</span>."
      </h2>
      <div className="mt-8 md:mt-12 w-px h-12 md:h-16 bg-black/10 mx-auto" />
    </motion.div>
  </section>
);

const BookingBanner = ({ whatsappLink }: { whatsappLink: string }) => (
  <section id="contacto" className="py-12 md:py-24 px-6 md:px-8 bg-white relative overflow-hidden">
    <motion.div 
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      className="max-w-4xl mx-auto text-center relative z-10"
    >
      <h2 className="text-4xl md:text-8xl font-serif font-light mb-12 md:mb-16 tracking-tighter leading-none uppercase text-black">
        Define tu <br className="hidden md:block" /><span className="italic opacity-30 uppercase">legado.</span>
      </h2>
      <motion.a 
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        href={whatsappLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block bg-black text-white px-12 md:px-20 py-6 md:py-8 text-[10px] tracking-[0.5em] font-bold uppercase transition-all shadow-2xl hover:bg-black/90"
      >
        RESERVAR AHORA
      </motion.a>
    </motion.div>
  </section>
);

const Footer = ({ brandName, whatsappLink, instagram }: { brandName: string; whatsappLink: string; instagram: string }) => (
  <footer className="pt-16 pb-8 px-8 bg-[#fdfcfb] border-t border-black/5">
    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-12 md:gap-24">
      <div className="max-w-sm">
        <div className="text-3xl md:text-4xl font-serif tracking-[0.3em] font-light mb-6 md:mb-8 uppercase text-black">{brandName}<span className="italic opacity-30">.</span></div>
        <div className="space-y-4 text-[10px] text-black/70 tracking-[0.3em] uppercase leading-relaxed">
          <p className="font-semibold text-black/95">Belleza, cosmética y cuidado personal</p>
          <p className="flex items-center gap-2 text-black/60"><span>📍</span> Córdoba, Capital</p>
          <p className="italic font-serif text-black/45 tracking-wider lowercase">“La pasión es el inicio del éxito 💫”</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-24 w-full md:w-auto text-black">
        <div>
          <h4 className="text-[10px] tracking-[0.6em] uppercase text-black/60 mb-12 font-semibold">Secciones</h4>
          <ul className="flex flex-col gap-6 text-[10px] tracking-[0.3em] uppercase">
            <li><a href="#trabajos" className="hover:text-black/60 transition-colors">Portafolio</a></li>
            <li><a href="#servicios" className="hover:text-black/60 transition-colors">Servicios</a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-[10px] tracking-[0.6em] uppercase text-black/60 mb-12 font-semibold">Social</h4>
          <ul className="flex flex-col gap-6 text-[10px] tracking-[0.3em] uppercase">
            <li className="flex items-center gap-3"><Instagram size={14} className="opacity-60" /> <a href={getInstagramUrl(instagram)} target="_blank" rel="noopener noreferrer" className="hover:text-black/60 transition-colors">Instagram</a></li>
            <li className="flex items-center gap-3"><Phone size={14} className="opacity-60" /> <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="hover:text-black/60 transition-colors">WhatsApp</a></li>
          </ul>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-8 text-[9px] tracking-[0.5em] text-black/40 uppercase text-center md:text-left w-full">
      <div className="w-full text-center">© 2024 {brandName} Studio • Todos los derechos reservados</div>
    </div>
  </footer>
);

export default function App() {
  const { brandName, whatsappLink, instagram, portfolio, loading } = useAppData();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fdfcfb] flex items-center justify-center">
        <div className="text-[10px] tracking-[0.5em] uppercase text-black/50 animate-pulse">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fdfcfb] selection:bg-black selection:text-white">
      <Navbar brandName={brandName} whatsappLink={whatsappLink} />
      <Hero brandName={brandName} whatsappLink={whatsappLink} />
      <StorySection brandName={brandName} />
      <RitualSection portfolio={portfolio} />
      <GallerySection portfolio={portfolio} instagram={instagram} />
      <ServicesSection whatsappLink={whatsappLink} portfolio={portfolio} />
      <div className="py-4 md:py-6 text-center overflow-hidden whitespace-nowrap bg-black text-white">
        <motion.div 
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="flex gap-16 md:gap-24 text-[9px] md:text-xs tracking-[0.4em] md:tracking-[0.5em] font-medium uppercase"
        >
          {Array(10).fill(`${brandName} BEAUTY EXPERIENCE • TIMELESS ARTISTRY • `).map((text, i) => (
            <span key={i}>{text}</span>
          ))}
        </motion.div>
      </div>
      <BookingBanner whatsappLink={whatsappLink} />
      <Footer brandName={brandName} whatsappLink={whatsappLink} instagram={instagram} />
    </div>
  );
}
