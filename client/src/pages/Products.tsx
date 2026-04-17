import { Layout } from "@/components/Layout";
import { useStore, Product } from "@/lib/store";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit, Image as ImageIcon } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const COLORS = [
  "bg-emerald-100 text-emerald-700",
  "bg-amber-100 text-amber-700",
  "bg-orange-100 text-orange-700",
  "bg-red-100 text-red-700",
  "bg-blue-100 text-blue-700",
  "bg-yellow-100 text-yellow-700",
  "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700",
];

const CATEGORIES = ["Getränke", "Lebensmittel", "Bäckerei", "Snacks", "Frische", "Sonstiges"];

export default function Products() {
  const { state, dispatch } = useStore();
  const { toast } = useToast();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    stock: "",
    category: "Sonstiges",
    color: COLORS[0],
    image: "",
    unit: "Stk",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      stock: "",
      category: "Sonstiges",
      color: COLORS[0],
      image: "",
      unit: "Stk",
    });
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      stock: product.stock.toString(),
      category: product.category,
      color: product.color,
      image: product.image || "",
      unit: product.unit || "Stk",
    });
    setEditingId(product.id);
    setIsAddOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim() || !formData.price || !formData.stock) {
      toast({ title: "Fehler", description: "Alle Felder sind erforderlich.", variant: "destructive" });
      return;
    }

    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock, 10);

    if (isNaN(price) || isNaN(stock) || price < 0 || stock < 0) {
      toast({ title: "Fehler", description: "Preis und Bestand müssen positive Zahlen sein.", variant: "destructive" });
      return;
    }

    if (editingId) {
      dispatch({
        type: "UPDATE_PRODUCT",
        id: editingId,
        product: {
          name: formData.name,
          price,
          stock,
          category: formData.category,
          color: formData.color,
          image: formData.image || undefined,
          unit: formData.unit,
        },
      });
      toast({ title: "Erfolg", description: "Artikel aktualisiert." });
    } else {
      dispatch({
        type: "ADD_PRODUCT",
        product: {
          name: formData.name,
          price,
          stock,
          category: formData.category,
          color: formData.color,
          image: formData.image || undefined,
          unit: formData.unit,
        },
      });
      toast({ title: "Erfolg", description: "Artikel hinzugefügt." });
    }

    resetForm();
    setIsAddOpen(false);
  };

  const handleDelete = (id: string) => {
    dispatch({ type: "DELETE_PRODUCT", id });
    toast({ title: "Gelöscht", description: "Artikel wurde entfernt." });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setFormData(prev => ({ ...prev, image: event.target?.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Layout title="Artikel">
      <div className="p-4 space-y-4 animate-fadeInUp pb-32 max-w-4xl mx-auto">
        
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">{state.products.length} Artikel gefunden</h2>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="default" className="rounded-full bg-primary text-white shadow-[0_0_20px_rgba(var(--primary),0.4)] font-bold px-4" onClick={handleOpenAdd}>
                <Plus className="h-4 w-4 mr-1" /> Neu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-3xl max-h-[90vh] overflow-y-auto glass-lg border-white/10 p-6">
              <DialogHeader>
                <DialogTitle className="text-white text-xl font-bold text-center">{editingId ? "Artikel bearbeiten" : "Neuer Artikel"}</DialogTitle>
              </DialogHeader>

              <div className="space-y-5 py-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Name</label>
                  <Input 
                    placeholder="Artikelname" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg focus-visible:ring-primary/50"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Preis (€)</label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg font-bold focus-visible:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Einheit</label>
                    <Select value={formData.unit} onValueChange={(val) => setFormData(prev => ({ ...prev, unit: val }))}>
                      <SelectTrigger className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg font-bold focus:ring-primary/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-lg border-white/10 rounded-2xl">
                        <SelectItem value="Stk" className="rounded-xl focus:bg-white/10">Stück (Stk)</SelectItem>
                        <SelectItem value="kg" className="rounded-xl focus:bg-white/10">Kilogramm (kg)</SelectItem>
                        <SelectItem value="g" className="rounded-xl focus:bg-white/10">Gramm (g)</SelectItem>
                        <SelectItem value="l" className="rounded-xl focus:bg-white/10">Liter (l)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Bestand ({formData.unit})</label>
                    <Input 
                      type="number" 
                      placeholder="0" 
                      value={formData.stock}
                      onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                      className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg font-bold focus-visible:ring-primary/50"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Kategorie</label>
                    <Select value={formData.category} onValueChange={(val) => setFormData(prev => ({ ...prev, category: val }))}>
                      <SelectTrigger className="glass border-white/10 text-white rounded-2xl h-14 px-4 text-lg focus:ring-primary/50">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-lg border-white/10 rounded-2xl">
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat} value={cat} className="rounded-xl focus:bg-white/10">{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Farbe</label>
                  <div className="grid grid-cols-4 gap-3 p-1">
                    {COLORS.map(color => (
                      <button
                        key={color}
                        className={`h-12 rounded-xl ${color} border-2 transition-all shadow-inner ${formData.color === color ? 'border-white ring-2 ring-primary/50 scale-110' : 'border-transparent hover:scale-105'}`}
                        onClick={() => setFormData(prev => ({ ...prev, color }))}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider px-1">Foto</label>
                  {formData.image && (
                    <div className="mb-3 w-full h-32 glass rounded-2xl overflow-hidden border border-white/10 shadow-inner">
                      <img src={formData.image} alt="preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <label className="flex items-center justify-center gap-2 px-4 h-14 glass border-white/5 rounded-2xl cursor-pointer hover:bg-white/5 transition-colors shadow-inner">
                    <ImageIcon className="h-5 w-5 text-gray-400" />
                    <span className="text-sm font-bold text-gray-300">Bild hochladen</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <DialogFooter className="flex-col gap-3 sm:flex-col mt-2">
                <Button onClick={handleSave} className="w-full h-14 rounded-2xl text-lg font-bold bg-primary hover:bg-primary/90 shadow-[0_0_20px_rgba(var(--primary),0.3)] text-white border-none">{editingId ? "Aktualisieren" : "Artikel speichern"}</Button>
                <DialogClose asChild>
                  <Button variant="ghost" className="w-full h-12 rounded-2xl text-gray-400 font-semibold hover:text-white hover:bg-white/5">Abbrechen</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-stagger">
          {state.products.map(product => (
            <Card key={product.id} className="glass-lg border-white/5 overflow-hidden hover:bg-white/5 transition-all duration-200 rounded-3xl p-1">
              <div className="flex gap-4 p-3">
                <div className={`w-20 h-20 rounded-2xl ${product.color} flex items-center justify-center shrink-0 text-center text-xs font-semibold bg-opacity-80 backdrop-blur-md shadow-inner border border-white/10 overflow-hidden`}>
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-2xl font-black">{product.name.charAt(0)}</span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0 flex flex-col justify-center">
                  <div className="font-bold text-lg text-white truncate leading-tight mb-1">{product.name}</div>
                  <div className="text-[10px] uppercase tracking-wider font-bold text-gray-400 mb-2">{product.category}</div>
                  <div className="flex gap-2 text-xs">
                    <span className="glass border-white/5 text-primary px-2.5 py-1 rounded-md font-bold shadow-inner">€{product.price.toFixed(2)} / {product.unit || "Stk"}</span>
                    <span className="glass border-white/5 px-2.5 py-1 rounded-md font-bold text-gray-300 shadow-inner">{product.stock} {product.unit || "Stk"}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 shrink-0 justify-center">
                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-full bg-white/5 hover:bg-white/10 text-white" onClick={() => handleOpenEdit(product)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-full text-gray-500 hover:text-red-400 hover:bg-red-500/10" onClick={() => handleDelete(product.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
