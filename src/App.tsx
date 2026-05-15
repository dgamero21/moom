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

const DEFAULT_PORTFOLIO: PortfolioItem[] = [];

// --- Hooks ---

const useAppData = () => {
  const [data, setData] = useState<AppData>({
    brandName: "MOOM",
    whatsapp: "543517716493",
    instagram: "",
    portfolio: DEFAULT_PORTFOLIO,
    loading: true
  });

  useEffect(() => {
    const fetchData = async () => {
      let currentBrandName = "MOOM";
      let currentWhatsapp = "543517716493";
      let currentInstagram = "";

      // Try to fetch brand and contact from sheet
      try {
        const sheetRes = await fetch("https://docs.google.com/spreadsheets/d/1Sv2c3uMyGhhKEU6yQN8bHNIdvOcqzlflP9Fc8NAFVsU/gviz/tq?tqx=out:csv&sheet=DATOS");
        if (sheetRes.ok) {
          const sheetCsv = await sheetRes.text();
          const rows = sheetCsv.split("\n").map(r => r.split(",").map(c => c.replace(/"/g, '')));
          
          currentWhatsapp = rows.find(r => r[0] === "WHATSAPP")?.[1] || currentWhatsapp;
          const instagramRow = rows.find(r => r[0] && (r[0].toUpperCase() === "INSTAGRAM" || r[0].toUpperCase() === "IG"));
          if (instagramRow) {
            currentInstagram = instagramRow.slice(1).find(cell => cell.trim() !== "") || currentInstagram;
          }
          currentBrandName = rows[0]?.[4]?.trim() || rows[0]?.[2]?.trim() || currentBrandName;
        }
      } catch (err) {
        console.error("Sheet fetch error:", err);
      }

      // Try to fetch portfolio from Apps Script
      try {
        const portfolioRes = await fetch("https://script.google.com/macros/s/AKfycbx_aK7Gr8Nm7wHNmsT6CeQWOOLHA18n_UWpsNpHZOvC8kFjvVpk0S1sed3Z_MQm7nkFqA/exec");
        if (portfolioRes.ok) {
          const portfolioData = await portfolioRes.json();
          let parsedPortfolio = DEFAULT_PORTFOLIO;
          if (Array.isArray(portfolioData)) {
            parsedPortfolio = portfolioData;
          } else if (portfolioData && portfolioData.items) {
            parsedPortfolio = portfolioData.items;
          }
          setData({ brandName: currentBrandName, whatsapp: currentWhatsapp, instagram: currentInstagram, portfolio: parsedPortfolio, loading: false });
        } else {
          setData(prev => ({ ...prev, brandName: currentBrandName, whatsapp: currentWhatsapp, instagram: currentInstagram, loading: false }));
        }
      } catch (err) {
        console.error("Data fetch error:", err);
        setData(prev => ({ ...prev, brandName: currentBrandName, whatsapp: currentWhatsapp, instagram: currentInstagram, loading: false }));
      }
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
              {brandName} • Estética & Alta Costura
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
              Utilizamos ingredientes puros y técnicas que respetan la salud natural de tus uñas, logrando un equilibrio perfecto entre durabilidad y elegancia natural.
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
        <div className="mt-12 text-center">
          <p className="text-black/40 text-[10px] tracking-[0.5em] uppercase mb-10">Conecta con nosotros</p>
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

const ServiceCard = ({ title, price, description, image, index, whatsappLink }: { title: string; price: string; description: string; image: string; index: number; whatsappLink: string }) => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ delay: index * 0.1 }}
    viewport={{ once: true }}
    className="bg-white flex flex-col group border border-black/5 overflow-hidden"
  >
    <div className="aspect-[16/10] overflow-hidden grayscale group-hover:grayscale-0 transition-all duration-700">
      <img 
        src={image} 
        alt={title} 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
        referrerPolicy="no-referrer"
      />
    </div>
    <div className="p-6 md:p-10 flex flex-col flex-grow">
      <div className="flex flex-col gap-2 mb-6">
        <span className="text-[9px] tracking-[0.4em] font-bold text-black/40 uppercase">{price}</span>
        <h3 className="text-3xl font-serif italic text-black">{title}</h3>
      </div>
      <p className="text-sm text-black/70 leading-relaxed font-light mb-8 md:mb-12 tracking-wide flex-grow">
        {description}
      </p>
      
      <div className="grid grid-cols-2 gap-3 md:gap-4 mt-auto">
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
          href={whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 text-[9px] tracking-[0.3em] text-white font-bold uppercase bg-black py-4 transition-all"
        >
          RESERVAR
        </motion.a>
      </div>
    </div>
  </motion.div>
);

const ServicesSection = ({ whatsappLink, portfolio }: { whatsappLink: string; portfolio: PortfolioItem[] }) => {
  const srvImg1 = portfolio?.[2]?.image || "https://images.unsplash.com/photo-1607779097040-26e80aa78e66?auto=format&fit=crop&q=80&w=800";
  const srvImg2 = portfolio?.[3]?.image || "https://images.unsplash.com/photo-1515377905703-c4788e51af15?auto=format&fit=crop&q=80&w=800";
  const srvImg3 = portfolio?.[4]?.image || "https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800";

  return (
  <section id="servicios" className="py-10 md:py-20 bg-[#fdfcfb] relative">
    <div className="max-w-7xl mx-auto px-6 md:px-8">
      <div className="mb-10 md:mb-16 flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-8">
        <div className="max-w-2xl">
          <span className="text-[10px] tracking-[0.8em] uppercase text-black/40 block mb-4 md:mb-6 font-bold">Experiencia</span>
          <h2 className="text-4xl md:text-7xl font-serif font-light tracking-tight uppercase text-black">Servicios</h2>
        </div>
        <div className="h-px bg-black/10 flex-grow hidden md:block mb-4 mx-8" />
        <p className="text-[10px] tracking-[0.3em] uppercase text-black/50 font-medium md:mb-4">Cuidado • Arte • Rigor</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        <ServiceCard 
          index={0}
          whatsappLink={whatsappLink}
          image={srvImg1}
          title="Manicuría Premium" 
          price="Experiencia"
          description="Cuidado integral para tus manos con los mejores productos del mercado. Diseños personalizados y acabados perfectos de alta gama."
        />
        <ServiceCard 
          index={1}
          whatsappLink={whatsappLink}
          image={srvImg2}
          title="Esmaltado Semi" 
          price="Exclusivo"
          description="Duración y brillo incomparables. Trabajamos con técnicas avanzadas para proteger la salud de tus uñas y asegurar un acabado impecable."
        />
        <ServiceCard 
          index={2}
          whatsappLink={whatsappLink}
          image={srvImg3}
          title="Nail Art Design" 
          price="Arte"
          description="Transformamos tus uñas en pequeños lienzos. Creatividad sin límites para un estilo sofisticado que hable de tu personalidad única."
        />
      </div>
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
        <p className="text-[10px] text-black/70 leading-relaxed tracking-[0.4em] uppercase">
          Redefiniendo el concepto de belleza a través de la exclusividad y el arte contemporáneo.
        </p>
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
