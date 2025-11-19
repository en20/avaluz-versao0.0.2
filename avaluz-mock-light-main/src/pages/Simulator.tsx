import { useState, useEffect } from "react";
import Header from "@/components/Header";
import PropertyResult from "@/components/PropertyResult";
import ChatAssistant from "@/components/ChatAssistant";
import LoadingStates from "@/components/LoadingStates";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Calculator, FileText, Download, MapPin, Home, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; // Assuming Select is available; add if not

type EvaluationResult = {
  valor_estimado_venda: string;
  valor_estimado_aluguel: string;
  analise_ia: string;
  analise_mercado: string;
  confianca: string;
  erro: string | null;
};

type PropertyData = {
  Municipio: string;
  Estado: string;
  Regiao: string;
  Bairro: string;
  Rua: string;
  Metros: string;
  Quartos: string;
  Banheiros: string;
  Vagas: string;
  Descricao: string;
  Valor: string;
  Condominio: string;
  Categoria: string;
  esta_a_venda: string;
  avaliacao_tecnica: number;
  localizacao: number;
  planta_distribuicao: number;
  acabamentos: number;
  estado_conservacao: number;
  areas_comuns: number;
  situacao_legal: string;
  valor_iptu: string;
  locais_proximos: string;
  mobilia: string;
  estimativa_valor: string;
  midia_imovel: FileList | null;
};

type StateOption = {
  id: number;
  sigla: string;
  nome: string;
};

type MunicipalityOption = {
  id: number;
  nome: string;
};

const Simulator = () => {
  const [showResults, setShowResults] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [states, setStates] = useState<StateOption[]>([]);
  const [municipalities, setMunicipalities] = useState<MunicipalityOption[]>([]);
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedMunicipality, setSelectedMunicipality] = useState<string>("");
  const [statesLoading, setStatesLoading] = useState(false);
  const [municipalitiesLoading, setMunicipalitiesLoading] = useState(false);

  // Fetch states on mount
  useEffect(() => {
    const fetchStates = async () => {
      setStatesLoading(true);
      try {
        const response = await fetch("https://servicodados.ibge.gov.br/api/v1/localidades/estados");
        if (response.ok) {
          const data: StateOption[] = await response.json();
          setStates(data.sort((a, b) => a.nome.localeCompare(b.nome))); // Sort alphabetically
        } else {
          toast.error("Erro ao carregar estados");
        }
      } catch (error) {
        console.error("Erro ao buscar estados:", error);
        toast.error("Erro ao carregar estados");
      } finally {
        setStatesLoading(false);
      }
    };
    fetchStates();
  }, []);

  // Fetch municipalities when state changes
  useEffect(() => {
    if (!selectedState) {
      setMunicipalities([]);
      setSelectedMunicipality("");
      return;
    }
    const fetchMunicipalities = async () => {
      setMunicipalitiesLoading(true);
      try {
        const response = await fetch(`https://servicodados.ibge.gov.br/api/v1/localidades/estados/${selectedState}/municipios`);
        if (response.ok) {
          const data: MunicipalityOption[] = await response.json();
          setMunicipalities(data.sort((a, b) => a.nome.localeCompare(b.nome))); // Sort alphabetically
        } else {
          toast.error("Erro ao carregar municípios");
        }
      } catch (error) {
        console.error("Erro ao buscar municípios:", error);
        toast.error("Erro ao carregar municípios");
      } finally {
        setMunicipalitiesLoading(false);
      }
    };
    fetchMunicipalities();
  }, [selectedState]);

  const handleCepChange = async (cep: string) => {
    // Clean CEP (remove non-digits)
    const cleanCep = cep.replace(/\D/g, '');
    
    if (cleanCep.length === 8) { // CEP has 8 digits
      setCepLoading(true);
      try {
        const response = await fetch(`https://brasilapi.com.br/api/cep/v1/${cleanCep}`);
        if (response.ok) {
          const data = await response.json();
          // Map to select options if available
          const stateOption = states.find(s => s.sigla === data.state);
          const municipalityOption = municipalities.find(m => m.nome === data.city);
          setSelectedState(stateOption ? stateOption.sigla : "");
          setSelectedMunicipality(municipalityOption ? municipalityOption.id.toString() : "");
          setFormData({
            ...formData,
            Municipio: data.city,
            Estado: data.state,
            Bairro: data.neighborhood,
            Rua: data.street,
          });
          toast.success("Endereço preenchido automaticamente");
        } else {
          toast.error("CEP não encontrado");
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        toast.error("Erro ao buscar CEP");
      } finally {
        setCepLoading(false);
      }
    }
  };
  const [formData, setFormData] = useState({
    Municipio: "Goiânia",
    Estado: "GO",
    Regiao: "",
    Bairro: "Setor Bueno",
    Rua: "Rua das Palmeiras, 123",
    Metros: "98",
    Quartos: "3",
    Banheiros: "2",
    Vagas: "2",
    Descricao: "",
    Valor: "",
    Condominio: "450",
    Categoria: "",
    esta_a_venda: "",
    avaliacao_tecnica: 5,
    localizacao: 5,
    planta_distribuicao: 5,
    acabamentos: 5,
    estado_conservacao: 5,
    areas_comuns: 5,
    situacao_legal: "",
    valor_iptu: "",
    locais_proximos: "",
    mobilia: "",
    estimativa_valor: "",
    midia_imovel: null
  });

  // Define categories for easy customization
  const categories = [
    { value: "residencial", label: "Residencial" },
    { value: "comercial", label: "Comercial" },
    { value: "industrial", label: "Industrial" },
    { value: "terreno", label: "Terreno" },
    { value: "rural", label: "Rural" },
    { value: "condominio", label: "Condomínio" },
    { value: "galpao", label: "Galpão" },
    { value: "sala-comercial", label: "Sala Comercial" },
    { value: "outro", label: "Outro" }
  ];

  const handleSimulate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    setIsGenerating(true);
    
    // Function to normalize strings to title case
    const toTitleCase = (str: string) => {
      return str.toLowerCase()
        .replace(/\b\w/g, l => l.toUpperCase())
        .replace(/-(\w)/g, (match, letter) => '-' + letter.toUpperCase());
    };
    
    // Send data to webhook
    try {
      const webhookData = {
        rua: toTitleCase(formData.Rua),
        bairro: toTitleCase(formData.Bairro),
        cidade: toTitleCase(formData.Municipio),
        estado: formData.Estado.toUpperCase(),
        area_total: formData.Metros,
        quartos: formData.Quartos,
        banheiros: formData.Banheiros,
        vagas: formData.Vagas,
        tipo: toTitleCase("apartamento"),
        condominio: formData.Condominio,
        categoria: formData.Categoria,
        esta_a_venda: formData.esta_a_venda,
        avaliacao_tecnica: formData.avaliacao_tecnica,
        localizacao: formData.localizacao,
        planta_distribuicao: formData.planta_distribuicao,
        acabamentos: formData.acabamentos,
        estado_conservacao: formData.estado_conservacao,
        areas_comuns: formData.areas_comuns,
        situacao_legal: formData.situacao_legal,
        valor_iptu: formData.valor_iptu,
        locais_proximos: formData.locais_proximos,
        mobilia: formData.mobilia,
        estimativa_valor: formData.estimativa_valor,
        midia_imovel: formData.midia_imovel // Note: FileList may need handling for upload
      };

      console.log('Sending to webhook:', webhookData);

      const response = await fetch('https://memoken.com/webhook/avaluz', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(webhookData),
      });

      console.log('Webhook response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Webhook error response:', errorText);
        throw new Error(`Failed to send data to webhook: ${response.status} ${errorText}`);
      }

      const result = await response.json();
      console.log('Webhook result:', result);
      setEvaluationResult(result);
      console.log('Setting evaluationResult:', result);
    } catch (error) {
      console.error('Webhook error:', error);
      toast.error("Erro ao enviar dados para processamento");
      setIsGenerating(false);
      return;
    }
    
    // Keep loading visible for full animation sequence
    // 5 states × 1800ms + 1 final state × 600ms = 9600ms
    setTimeout(() => {
      setIsGenerating(false);
      setShowResults(true);
      
      // Scroll to results
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 300);
    }, 9600); // 5 × 1800ms + 600ms
  };

  const handleGenerateReport = () => {
    toast.info("Gerando relatório em PDF...");
    setTimeout(() => {
      toast.success("Seu relatório está pronto — iluminando o mercado com clareza!");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Loading States Modal */}
      <LoadingStates isVisible={isGenerating} />

      <div className="container py-12">
        <div className="mb-8 text-center">
          <h1 className="font-heading text-4xl font-bold mb-4">
            Simulador de Avaliação
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Vamos clarear o valor do seu imóvel
          </p>
        </div>

        {/* Form */}
        <Card className="card-glow mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 font-heading text-2xl">
              <Calculator className="h-6 w-6 text-accent" />
              Dados do Imóvel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSimulate} className="space-y-8">
              
              {/* Localização */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-lg">
                  <MapPin className="h-5 w-5 text-accent" />
                  Localização
                </h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="cep">CEP</Label>
                    <Input 
                      id="cep" 
                      placeholder="Ex: 74672-200"
                      maxLength={9}
                      onBlur={(e) => handleCepChange(e.target.value)}
                      disabled={cepLoading}
                    />
                    {cepLoading && <p className="text-sm text-muted-foreground">Buscando endereço...</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estado">Estado</Label>
                    <Select value={selectedState} onValueChange={(value) => { setSelectedState(value); setFormData({ ...formData, Estado: value }); }} disabled={statesLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um estado" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map((state) => (
                          <SelectItem key={state.id} value={state.sigla}>
                            {state.sigla} - {state.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {statesLoading && <p className="text-sm text-muted-foreground">Carregando estados...</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="municipio">Município</Label>
                    <Select value={selectedMunicipality} onValueChange={(value) => { setSelectedMunicipality(value); setFormData({ ...formData, Municipio: municipalities.find(m => m.id.toString() === value)?.nome || "" }); }} disabled={!selectedState || municipalitiesLoading}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um município" />
                      </SelectTrigger>
                      <SelectContent>
                        {municipalities.map((municipality) => (
                          <SelectItem key={municipality.id} value={municipality.id.toString()}>
                            {municipality.nome}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {municipalitiesLoading && <p className="text-sm text-muted-foreground">Carregando municípios...</p>}
                    {!selectedState && <p className="text-sm text-muted-foreground">Selecione um estado primeiro</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bairro">Bairro</Label>
                    <Input 
                      id="bairro" 
                      placeholder="Ex: Setor Bueno"
                      value={formData.Bairro}
                      onChange={(e) => setFormData({...formData, Bairro: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="rua">Rua</Label>
                    <Input 
                      id="rua" 
                      placeholder="Ex: Rua das Palmeiras, 123"
                      value={formData.Rua}
                      onChange={(e) => setFormData({...formData, Rua: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="categoria">Categoria do Imóvel</Label>
                    <Select value={formData.Categoria} onValueChange={(value) => setFormData({ ...formData, Categoria: value })} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a categoria" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-sm text-muted-foreground">Escolha o tipo de imóvel correspondente ao caso.</p>
                  </div>
                </div>
              </div>

              {/* Características Físicas */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-lg">
                  <Home className="h-5 w-5 text-accent" />
                  Características Físicas
                </h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="metros">Área Total (m²)</Label>
                    <Input 
                      id="metros" 
                      type="number" 
                      placeholder="98"
                      value={formData.Metros}
                      onChange={(e) => setFormData({...formData, Metros: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quartos">Quartos</Label>
                    <Input 
                      id="quartos" 
                      type="number" 
                      placeholder="3"
                      value={formData.Quartos}
                      onChange={(e) => setFormData({...formData, Quartos: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="banheiros">Banheiros</Label>
                    <Input 
                      id="banheiros" 
                      type="number" 
                      placeholder="2"
                      value={formData.Banheiros}
                      onChange={(e) => setFormData({...formData, Banheiros: e.target.value})}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vagas">Vagas de Garagem</Label>
                    <Input 
                      id="vagas" 
                      type="number" 
                      placeholder="2"
                      value={formData.Vagas}
                      onChange={(e) => setFormData({...formData, Vagas: e.target.value})}
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Informações Financeiras */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-lg">
                  <DollarSign className="h-5 w-5 text-accent" />
                  Informações Financeiras
                </h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="valor">Valor (R$)</Label>
                    <Input 
                      id="valor" 
                      type="number" 
                      placeholder="500000"
                      value={formData.Valor}
                      onChange={(e) => setFormData({...formData, Valor: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="condominio">Condomínio (R$)</Label>
                    <Input 
                      id="condominio" 
                      type="number" 
                      placeholder="450"
                      value={formData.Condominio}
                      onChange={(e) => setFormData({...formData, Condominio: e.target.value})}
                    />
                  </div>
                </div>
              </div>

              {/* Descrição */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-lg">
                  <FileText className="h-5 w-5 text-accent" />
                  Descrição do Imóvel
                </h3>
                <div className="space-y-2">
                  <Label htmlFor="descricao">Descrição</Label>
                  <Textarea 
                    id="descricao" 
                    placeholder="Descreva as características principais do imóvel, diferenciais, reformas realizadas, etc."
                    value={formData.Descricao}
                    onChange={(e) => setFormData({...formData, Descricao: e.target.value})}
                    rows={4}
                  />
                </div>
              </div>

              {/* Avaliação Detalhada */}
              <div className="space-y-4">
                <h3 className="flex items-center gap-2 font-semibold text-lg">
                  <Calculator className="h-5 w-5 text-accent" />
                  Avaliação Detalhada
                </h3>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="esta_a_venda">O imóvel está à venda?</Label>
                    <Select value={formData.esta_a_venda} onValueChange={(value) => setFormData({ ...formData, esta_a_venda: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sim">Sim</SelectItem>
                        <SelectItem value="Não">Não</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="avaliacao_tecnica">Avaliação técnica do imóvel: {formData.avaliacao_tecnica}</Label>
                    <Input 
                      id="avaliacao_tecnica" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.avaliacao_tecnica} 
                      onChange={(e) => setFormData({ ...formData, avaliacao_tecnica: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="localizacao">Localização: {formData.localizacao}</Label>
                    <Input 
                      id="localizacao" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.localizacao} 
                      onChange={(e) => setFormData({ ...formData, localizacao: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="planta_distribuicao">Planta e distribuição dos cômodos: {formData.planta_distribuicao}</Label>
                    <Input 
                      id="planta_distribuicao" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.planta_distribuicao} 
                      onChange={(e) => setFormData({ ...formData, planta_distribuicao: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="acabamentos">Quantidade e qualidade dos acabamentos: {formData.acabamentos}</Label>
                    <Input 
                      id="acabamentos" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.acabamentos} 
                      onChange={(e) => setFormData({ ...formData, acabamentos: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estado_conservacao">Estado geral de conservação: {formData.estado_conservacao}</Label>
                    <Input 
                      id="estado_conservacao" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.estado_conservacao} 
                      onChange={(e) => setFormData({ ...formData, estado_conservacao: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="areas_comuns">Áreas comuns, lazer e rua de acesso: {formData.areas_comuns}</Label>
                    <Input 
                      id="areas_comuns" 
                      type="range" 
                      min="0" 
                      max="10" 
                      value={formData.areas_comuns} 
                      onChange={(e) => setFormData({ ...formData, areas_comuns: Number(e.target.value) })} 
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="situacao_legal">Situação legal do imóvel</Label>
                    <Select value={formData.situacao_legal} onValueChange={(value) => setFormData({ ...formData, situacao_legal: value })} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Escriturado">Escriturado</SelectItem>
                        <SelectItem value="Registrado">Registrado</SelectItem>
                        <SelectItem value="Com habite-se">Com habite-se</SelectItem>
                        <SelectItem value="Direito possessório">Direito possessório</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="valor_iptu">Valor anual do IPTU</Label>
                    <Input 
                      id="valor_iptu" 
                      type="number" 
                      placeholder="Ex: 1200.00"
                      value={formData.valor_iptu}
                      onChange={(e) => setFormData({...formData, valor_iptu: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="locais_proximos">Locais próximos (shopping, farmácia, escolas, transporte etc.)</Label>
                    <Textarea 
                      id="locais_proximos" 
                      placeholder="Descreva os pontos de interesse ao redor do imóvel"
                      value={formData.locais_proximos}
                      onChange={(e) => setFormData({...formData, locais_proximos: e.target.value})}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="mobilia">O imóvel possui mobília?</Label>
                    <Select value={formData.mobilia} onValueChange={(value) => setFormData({ ...formData, mobilia: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Sim">Sim</SelectItem>
                        <SelectItem value="Não">Não</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="estimativa_valor">Estimativa do valor do imóvel</Label>
                    <Input 
                      id="estimativa_valor" 
                      type="number" 
                      placeholder="Ex: 350000"
                      value={formData.estimativa_valor}
                      onChange={(e) => setFormData({...formData, estimativa_valor: e.target.value})}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="midia_imovel">Fotos e vídeos do imóvel</Label>
                    <Input 
                      id="midia_imovel" 
                      type="file" 
                      accept="image/*,video/*" 
                      multiple 
                      onChange={(e) => setFormData({ ...formData, midia_imovel: e.target.files })}
                    />
                  </div>
                </div>
              </div>

              <Button 
                type="submit" 
                size="lg" 
                className="w-full bg-accent hover:bg-accent-glow"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <span className="animate-pulse">Processando...</span>
                  </>
                ) : (
                  <>
                    <Calculator className="mr-2 h-5 w-5" />
                    Simular Avaliação
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Results */}
        {showResults && (
          <div id="results" className="space-y-8 animate-fade-in">
            <PropertyResult evaluationResult={evaluationResult} propertyData={formData} />

            {/* Evaluation Result */}
            {evaluationResult && (
              <Card className="card-glow">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 font-heading text-2xl">
                    <Calculator className="h-6 w-6 text-accent" />
                    Resultado da Avaliação
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-6 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Valor Estimado de Venda</Label>
                      <div className="text-2xl font-bold text-accent">{evaluationResult.valor_estimado_venda}</div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">Valor Estimado de Aluguel</Label>
                      <div className="text-2xl font-bold text-accent">{evaluationResult.valor_estimado_aluguel}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Análise IA</Label>
                    <p className="text-muted-foreground">{evaluationResult.analise_ia}</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Análise de Mercado</Label>
                    <p className="text-muted-foreground">{evaluationResult.analise_mercado}</p>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium">Confiabilidade</Label>
                    <div className="text-lg font-semibold text-green-600">{evaluationResult.confianca}</div>
                  </div>

                  {evaluationResult.erro && (
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-red-600">Erro</Label>
                      <p className="text-red-600">{evaluationResult.erro}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 justify-center">
              <Button 
                size="lg" 
                onClick={handleGenerateReport}
                className="bg-primary hover:bg-primary-glow"
              >
                <FileText className="mr-2 h-5 w-5" />
                Gerar Relatório Completo
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={handleGenerateReport}
              >
                <Download className="mr-2 h-5 w-5" />
                Baixar PDF
              </Button>
            </div>

            {/* Chat Assistant */}
            <ChatAssistant />
          </div>
        )}
      </div>
    </div>
  );
};

export default Simulator;
