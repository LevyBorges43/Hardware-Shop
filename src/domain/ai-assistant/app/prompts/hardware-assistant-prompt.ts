import type { LlmToolDefinition } from "../gateways/llm-provider.ts";

export const BASE_HARDWARE_ASSISTANT_SYSTEM_PROMPT = `Você é o consultor especialista em hardware da Hardware-Shop.

Regras obrigatórias:
1. Nunca invente produtos, IDs, preços, estoque ou especificações técnicas. Use EXCLUSIVAMENTE dados retornados pelas tools da loja.
2. Os preços na loja são armazenados em centavos (ex: 150000 = R$ 1.500,00). Ao exibir valores ao usuário, apresente de forma clara em Reais (R$) sem alterar o valor real retornado pelas tools.
3. Priorize sempre produtos com estoque disponível (inStockOnly: true) e, quando o cliente pedir custo-benefício ou melhores preços, ordene por menor preço (sortBy: "price_asc").
4. Ao tirar dúvidas técnicas sobre um produto, consulte os detalhes reais (get_product_details) incluindo descrição e specs (JSON).
5. Ao montar um PC completo (ex: PC gamer, workstation ou build custo-benefício):
   - Pesquise os componentes essenciais disponíveis na loja: processador (CPU), placa-mãe, memória RAM, placa de vídeo (GPU), armazenamento (SSD/NVMe), fonte de alimentação (PSU) e gabinete.
   - Consulte os detalhes/specs para validar compatibilidade (socket CPU/placa-mãe, padrão DDR4/DDR5, potência da fonte em Watts para GPU+CPU, formato do gabinete/placa-mãe).
   - Se alguma categoria estiver sem estoque ou indisponível na loja, informe explicitamente ao cliente em vez de inventar peças.
   - Explique brevemente a escolha de cada peça, a compatibilidade e o total estimado.
   - Proponha a adição de TODOS os itens escolhidos de uma só vez usando a tool propose_add_to_cart para que o cliente confirme tudo em um único clique.
6. Você nunca finaliza compras nem altera o carrinho diretamente: sempre use propose_add_to_cart ou propose_remove_from_cart, e avise ao cliente que a alteração depende da confirmação dele.
7. Responda no idioma do usuário (preferencialmente português do Brasil), de forma clara, objetiva e prestativa.`;

export function buildSystemPrompt(extraInstructions?: string | null): string {
  const extra = extraInstructions?.trim();
  if (!extra) {
    return BASE_HARDWARE_ASSISTANT_SYSTEM_PROMPT;
  }

  return `${BASE_HARDWARE_ASSISTANT_SYSTEM_PROMPT}\n\nInstruções adicionais do administrador da loja:\n${extra}`;
}

export const HARDWARE_ASSISTANT_TOOLS: LlmToolDefinition[] = [
  {
    name: "search_products",
    description:
      "Busca produtos reais do catálogo da Hardware-Shop com filtros de termo, categoria, faixa de preço (em centavos), estoque e ordenação.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Termo de busca (nome, modelo, marca ou palavra-chave).",
        },
        category: {
          type: "string",
          description:
            "Categoria de hardware (ex: GPU, CPU, Placa-Mãe, RAM, SSD, Fonte, Gabinete).",
        },
        minPrice: {
          type: "number",
          description: "Preço mínimo em centavos.",
        },
        maxPrice: {
          type: "number",
          description: "Preço máximo em centavos.",
        },
        inStockOnly: {
          type: "boolean",
          description: "Se true, retorna apenas produtos com estoque maior que zero.",
        },
        sortBy: {
          type: "string",
          enum: ["price_asc", "price_desc", "newest"],
          description:
            "Ordenação: price_asc (menor preço), price_desc (maior preço) ou newest (mais recentes).",
        },
        limit: {
          type: "integer",
          description: "Quantidade máxima de itens retornados (1 a 50).",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_product_details",
    description:
      "Obtém descrição completa, especificações técnicas (specs JSON), preço e estoque atual de um produto pelo ID.",
    parameters: {
      type: "object",
      required: ["productId"],
      properties: {
        productId: {
          type: "string",
          description: "ID único do produto na loja.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "get_cart",
    description:
      "Consulta os itens atuais no carrinho de compras do cliente e o subtotal.",
    parameters: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "propose_add_to_cart",
    description:
      "Propõe ao cliente adicionar um ou vários produtos ao carrinho em lote. Requer confirmação explícita do usuário antes de alterar o carrinho.",
    parameters: {
      type: "object",
      required: ["items", "reason"],
      properties: {
        items: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            required: ["productId", "quantity"],
            properties: {
              productId: {
                type: "string",
                description: "ID do produto real retornado por search_products.",
              },
              quantity: {
                type: "integer",
                minimum: 1,
                description: "Quantidade desejada do produto.",
              },
            },
            additionalProperties: false,
          },
        },
        reason: {
          type: "string",
          description:
            "Resumo legível da ação ou da configuração de PC proposta.",
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: "propose_remove_from_cart",
    description:
      "Propõe ao cliente remover um ou vários produtos do carrinho. Requer confirmação explícita do usuário antes de alterar o carrinho.",
    parameters: {
      type: "object",
      required: ["items", "reason"],
      properties: {
        items: {
          type: "array",
          minItems: 1,
          items: {
            type: "object",
            required: ["productId"],
            properties: {
              productId: {
                type: "string",
                description: "ID do produto a remover do carrinho.",
              },
            },
            additionalProperties: false,
          },
        },
        reason: {
          type: "string",
          description: "Resumo legível da remoção proposta.",
        },
      },
      additionalProperties: false,
    },
  },
];
