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
  });

  const resetForm = () => {
    setFormData({
      name: "",
      price: "",
      stock: "",
      category: "Sonstiges",
      color: COLORS[0],
      image: "",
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
      <div className="p-4 space-y-4 animate-fadeInUp pb-24">
        
        <div className="flex justify-between items-center">
          <h2 className="text-sm font-medium text-gray-400">{state.products.length} Artikel</h2>
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="default" className="gap-2 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700" onClick={handleOpenAdd}>
                <Plus className="h-4 w-4" /> Neu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-[340px] rounded-xl max-h-[90vh] overflow-y-auto glass-lg border-white/10">
              <DialogHeader>
                <DialogTitle className="text-white">{editingId ? "Artikel bearbeiten" : "Neuer Artikel"}</DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Name</label>
                  <Input 
                    placeholder="Artikelname" 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="glass border-white/15 text-white rounded-lg"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Preis (€)</label>
                    <Input 
                      type="number" 
                      placeholder="0.00" 
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
                      className="glass border-white/15 text-white rounded-lg"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Bestand</label>
                    <Input 
                      type="number" 
                      placeholder="0" 
                      value={formData.stock}
                      onChange={(e) => setFormData(prev => ({ ...prev, stock: e.target.value }))}
                      className="glass border-white/15 text-white rounded-lg"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Kategorie</label>
                  <Select value={formData.category} onValueChange={(val) => setFormData(prev => ({ ...prev, category: val }))}>
                    <SelectTrigger className="glass border-white/15 text-white rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass border-white/15">
                      {CATEGORIES.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Farbe</label>
                  <div className="grid grid-cols-4 gap-2">
                    {COLORS.map(color => (
                      <button
                        key={color}
                        className={`h-10 rounded-lg ${color} border-2 transition-all ${formData.color === color ? 'border-white ring-2 ring-purple-500' : 'border-transparent'}`}
                        onClick={() => setFormData(prev => ({ ...prev, color }))}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-300">Foto</label>
                  {formData.image && (
                    <div className="mb-2 w-full h-24 glass rounded-lg overflow-hidden border border-white/10">
                      <img src={formData.image} alt="preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <label className="flex items-center gap-2 px-3 py-2 glass rounded-lg cursor-pointer hover:border-white/30 transition">
                    <ImageIcon className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-300">Bild hochladen</span>
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>

              <DialogFooter className="flex-col gap-2 sm:flex-col">
                <Button onClick={handleSave} className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700">{editingId ? "Aktualisieren" : "Hinzufügen"}</Button>
                <DialogClose asChild>
                  <Button variant="outline" className="glass border-white/15">Abbrechen</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3 animate-stagger">
          {state.products.map(product => (
            <Card key={product.id} className="glass-sm border-white/10 overflow-hidden hover:border-white/20 transition-all duration-300">
              <div className="flex gap-3 p-3">
                <div className={`w-16 h-16 rounded-lg ${product.color} flex items-center justify-center shrink-0 text-center text-xs font-semibold bg-opacity-70 backdrop-blur-sm`}>
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="w-full h-full object-cover rounded-lg" />
                  ) : (
                    product.name.substring(0, 3)
                  )}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-white truncate">{product.name}</div>
                  <div className="text-xs text-gray-400 mt-1">{product.category}</div>
                  <div className="flex gap-2 mt-2 text-xs">
                    <span className="glass-sm border-white/10 text-purple-400 px-2 py-1 rounded-full font-medium">€{product.price.toFixed(2)}</span>
                    <span className="glass-sm border-white/10 px-2 py-1 rounded-full text-gray-400">{product.stock} auf Lager</span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0">
                  <Button size="icon" variant="outline" className="h-8 w-8 rounded-full glass border-white/15" onClick={() => handleOpenEdit(product)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full" onClick={() => handleDelete(product.id)}>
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
