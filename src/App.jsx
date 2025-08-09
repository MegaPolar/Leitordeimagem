import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Upload, FileText, Download, CheckCircle } from 'lucide-react'
import './App.css'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [results, setResults] = useState(null)
  const [dragOver, setDragOver] = useState(false)

  const handleFileSelect = (file) => {
    if (file && (file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg')) {
      setSelectedFile(file)
      setResults(null)
    } else {
      alert('Por favor, selecione uma imagem PNG ou JPEG.')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    handleFileSelect(file)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setDragOver(false)
  }

  const processForm = async () => {
    if (!selectedFile) return

    setIsProcessing(true)
    
    try {
      const formData = new FormData()
      formData.append('file', selectedFile)

      const response = await fetch("https://recognizer-backendleitor.onrender.com/api/process-form", {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Erro ao processar o formulário')
      }

      const data = await response.json()
      setResults(data.products)
    } catch (error) {
      alert(`Erro: ${error.message}`)
      console.error('Erro ao processar formulário:', error)
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadResults = () => {
    if (!results) return

    const csvContent = 'Código_Produto,Quantidade\\n' + 
      results.map(item => `${item.codigo},${item.quantidade}`).join('\\n')
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'produtos_selecionados.txt'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Reconhecedor de Formulários
          </h1>
          <p className="text-lg text-gray-600">
            Faça upload de uma imagem do formulário para extrair os códigos de produtos selecionados
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Upload Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload do Formulário
              </CardTitle>
              <CardDescription>
                Selecione ou arraste uma imagem do formulário preenchido
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  dragOver
                    ? 'border-blue-500 bg-blue-50'
                    : selectedFile
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
              >
                {selectedFile ? (
                  <div className="space-y-2">
                    <CheckCircle className="h-12 w-12 text-green-500 mx-auto" />
                    <p className="text-sm font-medium text-green-700">
                      {selectedFile.name}
                    </p>
                    <p className="text-xs text-green-600">
                      Arquivo selecionado com sucesso
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload className="h-12 w-12 text-gray-400 mx-auto" />
                    <p className="text-sm text-gray-600">
                      Arraste uma imagem aqui ou clique para selecionar
                    </p>
                    <p className="text-xs text-gray-500">
                      PNG, JPEG até 10MB
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={(e) => handleFileSelect(e.target.files[0])}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
              </div>
              
              <div className="mt-4 space-y-2">
                <Button
                  onClick={processForm}
                  disabled={!selectedFile || isProcessing}
                  className="w-full"
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processando...
                    </>
                  ) : (
                    <>
                      <FileText className="h-4 w-4 mr-2" />
                      Processar Formulário
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Resultados
              </CardTitle>
              <CardDescription>
                Códigos de produtos extraídos do formulário
              </CardDescription>
            </CardHeader>
            <CardContent>
              {results ? (
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 mb-2">
                      Produtos Selecionados ({results.length})
                    </h3>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {results.map((item, index) => (
                        <div
                          key={index}
                          className="flex justify-between items-center bg-white p-2 rounded border"
                        >
                          <span className="font-mono text-sm">{item.codigo}</span>
                          <span className="text-sm text-gray-600">
                            Qtd: {item.quantidade}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <Button onClick={downloadResults} className="w-full" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Baixar Arquivo TXT
                  </Button>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FileText className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>Nenhum resultado ainda</p>
                  <p className="text-sm">
                    Faça upload e processe um formulário para ver os resultados
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Como usar</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <h3 className="font-medium mb-1">Upload</h3>
                <p className="text-sm text-gray-600">
                  Faça upload da imagem do formulário preenchido
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">2</span>
                </div>
                <h3 className="font-medium mb-1">Processar</h3>
                <p className="text-sm text-gray-600">
                  Clique em "Processar Formulário" para extrair os dados
                </p>
              </div>
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-bold">3</span>
                </div>
                <h3 className="font-medium mb-1">Baixar</h3>
                <p className="text-sm text-gray-600">
                  Baixe o arquivo TXT com os códigos dos produtos selecionados
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default App

