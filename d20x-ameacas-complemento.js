/* Estatísticas e resumos de ações extraídos dos suplementos fornecidos pelo usuário. */
window.NEX_THREAT_DETAILS={
  "Sobrevivendo ao Horror::Sepultado": {
    "pdfPage": 128,
    "vd": 20,
    "pv": 50,
    "defense": 16,
    "attributes": {
      "AGI": 1,
      "FOR": 3,
      "INT": 0,
      "PRE": 1,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+5"
      ],
      [
        "Reflexos",
        "1d20"
      ],
      [
        "Vontade",
        "1d20"
      ]
    ],
    "senses": [
      "Percepção 1d20 | Iniciativa 1d20 PERCEPÇÃO ÀS CEGAS"
    ],
    "skills": [
      [
        "Furtividade",
        "1d20+10"
      ]
    ],
    "presence": "DT 15 2d4 mental NEX 25%+ é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 5, Morte 10"
    ],
    "weaknesses": [
      "Energia"
    ],
    "extraMovement": [
      "escalada: 9m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — DEDOS ÓSSEOS",
        "test": "3d20+5",
        "damage": "1d6+5 corte",
        "effect": "Ação de RPG: três rolagens de ataque, com alcance natural de 3m."
      },
      {
        "type": "LIVRE",
        "name": "AGARRÃO",
        "test": "3d20+5",
        "effect": "Acerto na ação Dedos Ósseos libera uma tentativa da manobra Agarrar."
      },
      {
        "type": "PADRÃO",
        "name": "BATER DESESPERADO",
        "effect": "Área de 9m: pessoas e animais recebem Atordoado por uma rodada. Sucesso em Vontade (DT 14) troca por Abalado e concede imunidade ao efeito até o fim da cena."
      },
      {
        "type": "COMPLETA",
        "name": "TRAGAR",
        "effect": "Alvo Agarrado de tamanho Médio ou menor conserva a condição e fica imóvel. A aplicação e cada início de turno do alvo causam 2d4 de dano mental; Vontade (DT 14) reduz à metade. Máximo de um alvo; termina com a derrota da criatura."
      }
    ],
    "abilities": [
      {
        "name": "Membros longos",
        "effect": "Alcance natural na ficha: 3m."
      },
      {
        "name": "Parte do cenário",
        "effect": "Na forma de caixão, em cenário adequado, Furtividade +10. Personagem treinado que busca ameaças pode usar reação e Ocultismo (DT 20) para detectar presença paranormal."
      }
    ]
  },
  "Sobrevivendo ao Horror::Mescla": {
    "pdfPage": 130,
    "vd": 60,
    "pv": 100,
    "defense": 21,
    "attributes": {
      "AGI": 3,
      "FOR": 3,
      "INT": 1,
      "PRE": 1,
      "VIG": 2
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 3d20+10 FARO, PERCEPÇÃO ÀS CEGAS (ALCANCE LONGO)"
    ],
    "skills": [
      [
        "Acrobacia",
        "3d20+10"
      ],
      [
        "Atletismo",
        "3d20+10"
      ],
      [
        "Furtividade",
        "3d20+8"
      ]
    ],
    "presence": "DT 20 3d6 mental NEX 35%+ é imune",
    "immunities": [
      "Químico"
    ],
    "resistances": [
      "Balístico, corte, perfuração 10, Sangue 20"
    ],
    "weaknesses": [
      "Morte, fogo e frio"
    ],
    "extraMovement": [
      "escalada: 12m",
      "voo: 9m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GARRAS",
        "test": "3d20+10",
        "damage": "2d6+5 corte",
        "effect": "A ação possui duas rolagens de ataque."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CUSPE ÁCIDO",
        "test": "3d20+10",
        "damage": "3d12 Sangue",
        "effect": "Alcance da ação na ficha: curto."
      },
      {
        "type": "LIVRE",
        "name": "VOMITAR ÁCIDO",
        "effect": "Dois acertos de Garras contra o mesmo alvo na ação Agredir acrescentam 1d12 de Sangue ao dano de RPG."
      },
      {
        "type": "REAÇÃO",
        "name": "AGARRÃO",
        "test": "3d20+12",
        "effect": "Dois acertos de Garras no mesmo alvo durante Agredir liberam tentativa de Agarrar."
      },
      {
        "type": "COMPLETA",
        "name": "CAMUFLAGEM SOBRENATURAL",
        "effect": "Enquanto não observada por pessoas, permanece imóvel, com camuflagem total e Furtividade +10."
      },
      {
        "type": "COMPLETA",
        "name": "INCUBAR OVOS",
        "effect": "Contra alvo Agarrado, teste 3d20+10. Sucesso aplica 1d4 marcadores paranormais; Fortitude (DT 5 + 5 por marcador) evita. Consulte a progressão ficcional de Sangue Quente, incluindo estágio IV."
      },
      {
        "type": "COMPLETA",
        "name": "INVESTIDA INSECTOIDE",
        "effect": "Ação de RPG condicionada a posição elevada e alvo em alcance médio; resolva Investida e duas rolagens de Garras com o bônus previsto."
      }
    ],
    "abilities": [
      {
        "name": "Fluidos repugnantes",
        "effect": "Recebe Enjoado por uma rodada quem causar dano corpo a corpo ou em alcance curto à criatura ou receber dela dano de Sangue. Fortitude (DT 20) evita."
      },
      {
        "name": "Percepção multifacetada",
        "effect": "Imunidade às condições Flanqueado e Surpreendido."
      }
    ]
  },
  "Sobrevivendo ao Horror::Espectro Inesquecido": {
    "pdfPage": 134,
    "vd": 220,
    "pv": 340,
    "defense": 27,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 3,
      "PRE": 3,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "3d20+5"
      ],
      [
        "Reflexos",
        "3d20+15"
      ],
      [
        "Vontade",
        "4d20+15"
      ]
    ],
    "senses": [
      "Percepção 3d20+15 | Iniciativa 3d20+5 PERCEPÇÃO ÀS CEGAS, VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "Atletismo",
        "1d20+5"
      ],
      [
        "Ciências",
        "3d20+10"
      ],
      [
        "Furtividade",
        "2d20+10"
      ],
      [
        "Intimidação",
        "3d20+5"
      ],
      [
        "Intuição",
        "3d20+10"
      ],
      [
        "Investigação",
        "3d20+10"
      ],
      [
        "Medicina",
        "3d20+10"
      ],
      [
        "Percepção",
        "3d20+10"
      ]
    ],
    "presence": "DT 35 6d8 mental NEX 75%+ é imune",
    "resistances": [
      "Balístico, corte, impacto, perfuração, Conhecimento e Morte 15, Energia 25"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — LÂMINA ESPECTRAL",
        "test": "2d20+10",
        "damage": "1d4+31 Energia",
        "effect": "Margem de crítico registrada: 19."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA SINALIZADORA ESPECTRAL",
        "test": "3d20+15",
        "damage": "2d6+32 Energia",
        "effect": "Parâmetro de alcance no RPG: curto."
      },
      {
        "type": "LIVRE",
        "name": "CONHECIMENTO APLICADO",
        "effect": "Custo: 2 PE. Use Intelecto como atributo-base de uma perícia de RPG, exceto Luta e Pontaria."
      },
      {
        "type": "LIVRE",
        "name": "ECLÉTICO",
        "effect": "Para um único teste, 2 PE concedem treinamento ou 4 PE concedem grau veterano."
      },
      {
        "type": "LIVRE",
        "name": "INVESTIGAÇÃO CIENTÍFICA",
        "effect": "Uma vez por investigação, substitua por Ciências a perícia exigida em uma busca de pista."
      },
      {
        "type": "LIVRE",
        "name": "NA TRILHA CERTA",
        "effect": "Após sucesso em busca de pista, 1 PE acrescenta +1d20 ao próximo teste. Custo e bônus acumulam a cada sucesso consecutivo."
      },
      {
        "type": "LIVRE",
        "name": "PENSAMENTO ÁGIL",
        "effect": "Uma vez por rodada de investigação, gaste 2 PE para obter uma ação adicional de busca."
      },
      {
        "type": "LIVRE",
        "name": "PERITO",
        "effect": "Em Ciências ou Medicina, acrescente ao resultado o dado escolhido: 1d6 por 2 PE, 1d8 por 3 PE ou 1d10 por 4 PE."
      },
      {
        "type": "PADRÃO",
        "name": "EQUIPE DE TRAUMA",
        "effect": "Por 2 PE, retire uma condição negativa de aliado adjacente, exceto Morrendo."
      },
      {
        "type": "PADRÃO",
        "name": "PARAMÉDICO",
        "effect": "Cura de RPG: restaure 2d10 PV por 2 PE ou 3d10 PV por 3 PE, no espectro ou em aliado adjacente."
      },
      {
        "type": "COMPLETA",
        "name": "ATERRORIZAR",
        "effect": "Pessoas e animais em alcance curto recebem 2d8 de dano mental; Vontade (DT 15) reduz à metade."
      }
    ],
    "abilities": [
      {
        "name": "Balística avançada",
        "effect": "Bônus de dano de RPG +2 para a categoria de equipamento indicada; já incluído no ataque à distância da ficha."
      }
    ],
    "pe": 66
  },
  "Sobrevivendo ao Horror::Derretido": {
    "pdfPage": 136,
    "vd": 80,
    "pv": 140,
    "defense": 23,
    "attributes": {
      "AGI": 1,
      "FOR": 4,
      "INT": 0,
      "PRE": 1,
      "VIG": 4
    },
    "movement": "9m",
    "size": "ENORME",
    "saves": [
      [
        "Fortitude",
        "4d20+10"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 1d20+5 PERCEPÇÃO ÀS CEGAS"
    ],
    "skills": [
      [
        "Enganação",
        "1d20"
      ],
      [
        "Furtividade",
        "1d20"
      ]
    ],
    "presence": "DT 20 4d6 mental NEX 40%+ é imune",
    "immunities": [
      "Balístico, corte, impacto e perfuração"
    ],
    "resistances": [
      "Sangue 20"
    ],
    "weaknesses": [
      "Morte, fogo e químico"
    ],
    "extraMovement": [
      "escalada: 9m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "ARRASTAR REPULSIVO",
        "effect": "Até o próximo turno, durante movimento, seres e objetos selecionados na área podem acompanhar a criatura. Atletismo (DT 20) evita; personagens afetados recebem 4d6 de Sangue e Caído."
      },
      {
        "type": "PADRÃO",
        "name": "RASTRO CORROSIVO",
        "effect": "Até o próximo turno, as casas percorridas contam como terreno difícil. Entrar ou iniciar turno na área causa 1d6 de ácido no RPG, limitado a uma aplicação por ser por rodada."
      },
      {
        "type": "PADRÃO",
        "name": "SIMULAR CORPO",
        "effect": "Pode representar a silhueta de pessoa, animal ou objeto. Sob penumbra ou escuridão, +10 em Furtividade para esconder-se e em Enganação para disfarce no jogo."
      },
      {
        "type": "COMPLETA",
        "name": "CONSUMIR",
        "effect": "Efeito de RPG condicionado a ser inconsciente com 0 PV na área; restaure 20 PV da criatura."
      },
      {
        "type": "COMPLETA",
        "name": "DESLIZAR NOJENTO",
        "effect": "Deslocamento ficcional igual ao triplo do padrão, exceto ao passar por espaços apertados."
      }
    ],
    "abilities": [
      {
        "name": "Matéria nociva",
        "effect": "Entrada ou início de turno na área: 6d6 de Sangue, Lento e Enjoado por uma rodada. Fortitude (DT 20) reduz o dano à metade e evita Lento. Uma aplicação por rodada."
      },
      {
        "name": "Amorfo",
        "effect": "Pode passar por aberturas compatíveis com sua forma líquida sobrenatural; durante a passagem, recebe Lento."
      },
      {
        "name": "Liberdade de espaço",
        "effect": "Pode ocupar casas de outras criaturas se mantiver sua forma contínua. A área ocupada é terreno difícil."
      }
    ]
  },
  "Sobrevivendo ao Horror::O Uivar": {
    "pdfPage": 138,
    "vd": 100,
    "pv": 100,
    "defense": 20,
    "attributes": {
      "AGI": 3,
      "INT": 3,
      "PRE": 3,
      "VIG": 1
    },
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+10 | Iniciativa 3d20+10 PERCEPÇÃO ÀS CEGAS"
    ],
    "presence": "DT 20 4d6 mental NEX 45%+ é imune",
    "immunities": [
      "Dano"
    ],
    "extraMovement": [
      "voo: 12m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "CONGELAR",
        "effect": "Área de 90m: 2d8 de frio; Fortitude (DT 20) reduz à metade. Iluminação e condições ambientais do cenário mudam a critério do mestre, até o fim da cena ou missão."
      },
      {
        "type": "PADRÃO",
        "name": "BEIJO GÉLIDO",
        "effect": "Manifestação de Energia com dano de jogo e condição Lento; Fortitude (DT 20) reduz o dano."
      },
      {
        "type": "MOVIMENTO",
        "name": "GRANIZO PERFURANTE",
        "effect": "Se usada com Congelar na mesma rodada, aplica 2d8 de perfuração no RPG a seres da área sem cobertura. Reflexos (DT 20) reduz à metade."
      }
    ],
    "abilities": [
      {
        "name": "Alterações climáticas",
        "effect": "Efeito ambiental ficcional de frio extremo e clima adverso num raio de 90m."
      },
      {
        "name": "Vibrações térmicas",
        "effect": "Condições da criatura: Invisível e Incorpóreo."
      }
    ]
  },
  "Sobrevivendo ao Horror::Melancolia": {
    "pdfPage": 141,
    "vd": 140,
    "pv": 200,
    "defense": 29,
    "attributes": {
      "AGI": 4,
      "INT": 4,
      "PRE": 3,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MINÚSCULA",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "4d20+5"
      ],
      [
        "Vontade",
        "3d20+5"
      ]
    ],
    "senses": [
      "Percepção 3d20+5 | Iniciativa 4d20+5 VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "Furtividade",
        "4d20+5"
      ]
    ],
    "presence": "DT 25 4d8 mental NEX 50%+ é imune",
    "immunities": [
      "Dano"
    ],
    "abilities": [
      {
        "name": "Parasita invisível",
        "effect": "Entidade normalmente imperceptível e Incorpórea; Vontade (DT 25) evita a condição paranormal."
      },
      {
        "name": "Parasitose melancólica",
        "effect": "Condição paranormal progressiva, resolvida por testes de Vontade com dificuldade crescente. Regras de referência: página 140."
      },
      {
        "name": "Enigma de Medo",
        "effect": "O Enigma de Medo pode ser superado ao perceber a manifestação e obter auxílio paranormal, reduzindo gradualmente sua dificuldade."
      }
    ]
  },
  "Sobrevivendo ao Horror::Quibungo": {
    "pdfPage": 144,
    "vd": 160,
    "pv": 320,
    "defense": 34,
    "attributes": {
      "AGI": 4,
      "FOR": 4,
      "INT": 1,
      "PRE": 3,
      "VIG": 4
    },
    "movement": "15m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "4d20+10"
      ],
      [
        "Reflexos",
        "4d20+10"
      ],
      [
        "Vontade",
        "3d20+5"
      ]
    ],
    "senses": [
      "Percepção 3d20+10 | Iniciativa 4d20+10 FARO, VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+10"
      ],
      [
        "Furtividade",
        "4d20+8"
      ],
      [
        "Sobrevivência",
        "1d20+20"
      ]
    ],
    "presence": "DT 25 4d8 mental NEX 55%+ é imune",
    "resistances": [
      "Balístico, impacto, perfuração e Sangue 20"
    ],
    "weaknesses": [
      "Morte"
    ],
    "extraMovement": [
      "escalada: 15m",
      "natação: 15m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GARRAS",
        "test": "4d20+20",
        "damage": "2d6+10 corte",
        "effect": "Quantidade de rolagens na ação: quatro."
      },
      {
        "type": "REAÇÃO",
        "name": "AGARRÃO",
        "test": "4d20+22",
        "effect": "Acerto de Garras permite tentar a manobra Agarrar."
      },
      {
        "type": "LIVRE",
        "name": "DILACERAR",
        "effect": "Uma vez por rodada, dois acertos de Garras no mesmo alvo adicionam 1d12+10 de perfuração no RPG."
      },
      {
        "type": "REAÇÃO",
        "name": "INSTINTOS BESTIAIS",
        "effect": "Uma vez por rodada, anula o dano de um ataque à distância ou de um efeito de área da ficha."
      },
      {
        "type": "COMPLETA",
        "name": "BOCARRA TORTURADORA",
        "effect": "Ação completa: exige alvo Agarrado, mantém a condição, estabelece cobertura e aplica dano recorrente no RPG."
      },
      {
        "type": "COMPLETA",
        "name": "INVESTIDA BRUTAL",
        "effect": "Ação de tabuleiro com até o dobro do deslocamento, sem exigência de linha reta; resolva Investida e duas rolagens de Garras."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDA",
        "test": "4d20+20",
        "damage": "3d12+10 perfuração",
        "effect": "Tipo de ação na ficha: ataque corpo a corpo."
      }
    ],
    "abilities": [
      {
        "name": "Besta da mata",
        "effect": "Em cenário de mata fechada, Furtividade +10 e camuflagem total perante seres a mais de 9m."
      },
      {
        "name": "Regeneração acelerada",
        "effect": "Registre Cura Acelerada 10/Morte."
      }
    ]
  },
  "Sobrevivendo ao Horror::Profundo": {
    "pdfPage": 148,
    "vd": 200,
    "pv": 380,
    "defense": 34,
    "attributes": {
      "AGI": 4,
      "FOR": 4,
      "INT": 2,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "6m",
    "size": "ENORME",
    "saves": [
      [
        "Fortitude",
        "2d20+10"
      ],
      [
        "Reflexos",
        "4d20+15"
      ],
      [
        "Vontade",
        "2d20+10"
      ]
    ],
    "senses": [
      "Percepção 2d20+10 | Iniciativa 4d20+15 PERCEPÇÃO ÀS CEGAS, VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "Furtividade",
        "4d20+10"
      ]
    ],
    "presence": "DT 30 6d6 mental NEX 65%+ é imune",
    "resistances": [
      "Balístico, corte, impacto, perfuração, Energia e Sangue 20"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "extraMovement": [
      "natação: 15m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDA",
        "test": "4d20+25",
        "damage": "4d10+20 perfuração",
        "effect": "Ação cadastrada como ataque corpo a corpo."
      },
      {
        "type": "REAÇÃO",
        "name": "AGARRÃO",
        "test": "4d20+30",
        "effect": "Acerto de Tentáculo libera teste de Agarrar (4d20+30). Pode manter um alvo na condição sem perder as ações de Tentáculos."
      },
      {
        "type": "LIVRE",
        "name": "MASTIGAR",
        "effect": "Uma vez por rodada, dois acertos de Tentáculos no mesmo alvo permitem a ação adicional Mordida."
      },
      {
        "type": "COMPLETA",
        "name": "ENGOLIR",
        "test": "4d20+30",
        "effect": "Ao iniciar turno com alvo Agarrado, resolva uma nova manobra. Sucesso mantém o personagem aprisionado pelo efeito paranormal; falha o libera."
      },
      {
        "type": "COMPLETA",
        "name": "ONDA ENERGÉTICA",
        "effect": "Efeito sobrenatural sobre dispositivos eletrônicos num raio de 90m, conforme decisão do mestre. Vontade (DT 25) do portador protege o item."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TENTÁCULOS",
        "test": "4d20+25",
        "damage": "2d10+10 impacto",
        "effect": "Resolva seis ataques da ficha, limitados a dois por alvo na mesma ação Agredir."
      }
    ],
    "abilities": [
      {
        "name": "Camuflagem submersa",
        "effect": "Submerso no cenário: camuflagem a 1,5m, camuflagem total além desse alcance e Furtividade +10."
      },
      {
        "name": "Regeneração acelerada",
        "effect": "Registre Cura Acelerada 20/Morte e fogo."
      }
    ]
  },
  "Sobrevivendo ao Horror::Memento Mori": {
    "pdfPage": 150,
    "vd": 260,
    "pv": 650,
    "defense": 44,
    "attributes": {
      "AGI": 1,
      "FOR": 1,
      "INT": 3,
      "PRE": 3,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "3d20+20"
      ],
      [
        "Reflexos",
        "1d20+15"
      ],
      [
        "Vontade",
        "3d20+20"
      ]
    ],
    "senses": [
      "Percepção 3d20+20 | Iniciativa 1d20+15 VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "Furtividade",
        "1d20+30"
      ]
    ],
    "presence": "DT 35 8d6 mental NEX 80%+ é imune",
    "resistances": [
      "Balístico, corte, impacto, perfuração e Morte 20"
    ],
    "weaknesses": [
      "Energia"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GARRAS",
        "test": "5d20+30",
        "damage": "4d10+30 corte",
        "effect": "Duas rolagens de ataque corpo a corpo no RPG."
      },
      {
        "type": "MOVIMENTO",
        "name": "VISAGEM",
        "effect": "Até três ativações por cena. Escolha teletransporte ficcional a espaço livre em alcance extremo ou Invisível até executar ação diferente de deslocamento."
      },
      {
        "type": "PADRÃO",
        "name": "ENCARAR O ABISMO",
        "effect": "Alvo em alcance curto: 4d10+30 de Morte e revelação sobrenatural de pensamentos e lembranças. Vontade (DT 35) reduz o dano à metade e impede a revelação."
      },
      {
        "type": "PADRÃO",
        "name": "REVELAR A AMPULHETA",
        "effect": "Pessoas a até 36m que percebam visualmente a ampulheta recebem 8d6 de dano mental; Vontade (DT 35) reduz à metade."
      },
      {
        "type": "COMPLETA",
        "name": "ATRAIR A AMPULHETA",
        "effect": "Recuperação sobrenatural da ampulheta em alcance curto, mesmo sem contato visual."
      }
    ],
    "abilities": [
      {
        "name": "A ampulheta da Morte",
        "effect": "Artefato ficcional indestrutível, 1 espaço, associado a alvo específico. Ação padrão, 2 PE e 2 SAN: revela nome e estimativa de tempo restante."
      },
      {
        "name": "Ininterrupto",
        "effect": "Uma ação de deslocamento por rodada; não sofre efeitos de jogo que diminuam ou impeçam o movimento."
      },
      {
        "name": "Inevitável fim",
        "effect": "Ao atingir 0 PV, desaparece até terminar a cena; pode retornar depois na narrativa."
      }
    ]
  },
  "Sobrevivendo ao Horror::Rascunho": {
    "pdfPage": 152,
    "vd": 300,
    "pv": 750,
    "defense": 48,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 5,
      "PRE": 5,
      "VIG": 2
    },
    "movement": "15m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "5d20+20"
      ],
      [
        "Reflexos",
        "2d20+15"
      ],
      [
        "Vontade",
        "5d20+25"
      ]
    ],
    "senses": [
      "Percepção 5d20+25 | Iniciativa 2d20+15 PERCEPÇÃO ÀS CEGAS, VISÃO NO ESCURO"
    ],
    "presence": "DT 35 7d8 mental NEX 90%+ é imune",
    "resistances": [
      "Balístico, corte, impacto, perfuração, Conhecimento e Energia 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "MOVIMENTO",
        "name": "POSSUIR OBJETO",
        "effect": "Uma vez por rodada, enquanto não observado, manifestação telecinética contra alvo em alcance médio: 4d6 de impacto no RPG; Reflexos (DT 35) reduz à metade. Dobre o dano para objeto de grande porte."
      },
      {
        "type": "PADRÃO",
        "name": "ATERRORIZAR",
        "effect": "Alvos escolhidos até 9m recebem 7d8 de dano mental; Vontade (DT 35) reduz à metade."
      },
      {
        "type": "COMPLETA",
        "name": "PISCAR",
        "effect": "Até três usos por cena: teletransporte sobrenatural para espaço livre em alcance extremo, mesmo sem visão. Ao aparecer adjacente a um ser, pode usar Aterrorizar como ação livre contra ele."
      }
    ],
    "abilities": [
      {
        "name": "Ele não existe",
        "effect": "Sob observação direta ou por reflexo, possui Invisível, Inaudível, Incorpóreo e sucesso automático em Furtividade. Sem observação, perde esses benefícios. Ações de combate sem visão seguem as penalidades de Cego."
      },
      {
        "name": "Vulnerabilidade à luz",
        "effect": "Sob iluminação completa, Defesa −10 e perda de RD; a criatura tenta deixar o encontro."
      }
    ]
  },
  "Sobrevivendo ao Horror::Medusa": {
    "pdfPage": 154,
    "vd": 320,
    "pv": 380,
    "defense": 50,
    "attributes": {
      "AGI": 5,
      "FOR": 5,
      "INT": 4,
      "PRE": 5,
      "VIG": 3
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "4d20+20"
      ],
      [
        "Reflexos",
        "4d20+20"
      ],
      [
        "Vontade",
        "5d20+25"
      ]
    ],
    "senses": [
      "Percepção 5d20+25 | Iniciativa 4d20+20 FARO, VISÃO NO ESCURO"
    ],
    "skills": [
      [
        "la tem",
        "4d20+20"
      ]
    ],
    "presence": "DT 40 9d6 mental NEX 95%+ é imune",
    "immunities": [
      "Conhecimento"
    ],
    "resistances": [
      "Corte, impacto, perfuração e Morte 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "extraMovement": [
      "escalada: 12m",
      "natação: 12m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GARRAS",
        "test": "5d20+35",
        "damage": "8d8+20 corte",
        "effect": "Resolva duas rolagens de ataque."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — JATO VENENOSO",
        "test": "5d20+35",
        "damage": "8d12 Morte",
        "effect": "Alcance longo no RPG; aplique o efeito Veneno Mortal da ficha."
      },
      {
        "type": "REAÇÃO",
        "name": "AGARRÃO",
        "test": "5d20+37",
        "effect": "Acerto da ação Cauda libera tentativa de Agarrar."
      },
      {
        "type": "LIVRE",
        "name": "DILACERAR",
        "effect": "Dois acertos de Garras acrescentam 8d8 de corte ao dano de jogo."
      },
      {
        "type": "PADRÃO",
        "name": "SUSSURRAR MALÉFICO",
        "effect": "Alvo em alcance médio recebe 6d10 de dano mental. Vontade (DT 40) reduz à metade."
      },
      {
        "type": "PADRÃO",
        "name": "SUGESTÕES IRRESISTÍVEIS",
        "effect": "Alvo em alcance médio: Vontade (DT 40). Falha aplica compulsão paranormal de olhar para a Medusa até o início do próximo turno."
      },
      {
        "type": "COMPLETA",
        "name": "RASTEJAR IMPARÁVEL",
        "effect": "Movimento de RPG de até o dobro do deslocamento, sem penalidade de terreno difícil. Se terminar adjacente a um ser, pode resolver Garras ou Cauda como ação livre."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CAUDA",
        "test": "5d20+35",
        "damage": "8d8+40 impacto",
        "effect": "Alcance cadastrado: curto."
      }
    ],
    "abilities": [
      {
        "name": "Camuflagem sombria",
        "effect": "Em penumbra ou escuridão, recebe camuflagem e Furtividade +10."
      },
      {
        "name": "Conhecimento de eras",
        "effect": "Grau expert em todas as perícias. Nas não listadas, use 4d20+20; possui comunicação normal."
      },
      {
        "name": "Olhar petrificante",
        "effect": "Contato visual direto: Reflexos (DT 40); falha aplica Petrificado. A derrota da criatura encerra a condição. Combate sem visão segue penalidades de Cego."
      },
      {
        "name": "Recuperação acelerada",
        "effect": "Cura Acelerada 20; não se aplica ao dano de críticos ou ao efeito de corte na localização especial da ficha (Defesa 60)."
      },
      {
        "name": "Veneno mortal",
        "effect": "Acerto de Garras ou Jato aplica Envenenado como condição ficcional. No início de cada turno do alvo, Fortitude (DT 40): falha causa 4d10 de Morte; sucesso encerra a condição."
      }
    ]
  },
  "Sobrevivendo ao Horror::Amigo Imaginário": {
    "pdfPage": 157,
    "vd": 360,
    "pv": 1000,
    "defense": 56,
    "attributes": {
      "AGI": 5,
      "FOR": 5,
      "INT": 3,
      "PRE": 5,
      "VIG": 4
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "4d20+20"
      ],
      [
        "Reflexos",
        "5d20+30"
      ],
      [
        "Vontade",
        "5d20+30"
      ]
    ],
    "senses": [
      "Percepção 5d20+30 | Iniciativa 5d20+30 PERCEPÇÃO ÀS CEGAS (ALCANCE EXTREMO)"
    ],
    "skills": [
      [
        "Furtividade",
        "5d20+28"
      ]
    ],
    "presence": "DT 40 8d8 mental",
    "immunities": [
      "Morte, Sangue"
    ],
    "resistances": [
      "Balístico, corte, impacto e perfuração 20"
    ],
    "weaknesses": [
      "Energia"
    ],
    "extraMovement": [
      "escalada: 15m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GARRAS",
        "test": "5d20+40",
        "damage": "4d10+10 corte",
        "effect": "Ação com duas rolagens de ataque corpo a corpo."
      },
      {
        "type": "REAÇÃO",
        "name": "AGARRÃO",
        "test": "5d20+42",
        "effect": "Acerto de Tentáculo libera Agarrar. Destruir o tentáculo na ficha encerra a condição: Defesa 30, 50 PV, imunidade a Morte e Sangue, vulnerabilidade a Energia. A criatura perde também 50 PV."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TENTÁCULOS",
        "test": "5d20+40",
        "damage": "4d10+20 impacto",
        "effect": "Alcance da ação de RPG: médio."
      },
      {
        "type": "COMPLETA",
        "name": "DERRETER",
        "damage": "4d10+10 Morte + 4d10+10 Sangue",
        "effect": "Exige alvo Agarrado; Fortitude (DT 40) reduz o dano de jogo à metade."
      },
      {
        "type": "COMPLETA",
        "name": "DISSOLVER",
        "damage": "4d10+20 químico",
        "effect": "Contra alvo Agarrado, Fortitude (DT 40) reduz o dano à metade. A criatura recupera PV em valor igual ao dano aplicado."
      }
    ],
    "abilities": [
      {
        "name": "Quadros",
        "effect": "Observar uma das sete pinturas pode exigir Vontade (DT 40) e acionar Entrar no Quadro. Efeito de 8d8 de dano mental, evitado por Vontade (DT 40). A manifestação enfraquece a Membrana."
      },
      {
        "name": "O sino",
        "effect": "Efeito sonoro ficcional pode restringir o afastamento do personagem até acabar a cena; repete-se a cada início de turno do personagem."
      },
      {
        "name": "Frenesi de Sangue",
        "effect": "Quando Machucado: VIG 5, Fortitude 5d20+30, escalada 15m, duas ações padrão e duas de movimento. O sino substitui Pasmo por compulsão ficcional; novo teste de Vontade, com imunidade pela cena em caso de sucesso."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Assecla": {
    "pdfPage": 28,
    "vd": 40,
    "pv": 30,
    "defense": 18,
    "attributes": {
      "AGI": 1,
      "FOR": 2,
      "INT": 2,
      "PRE": 1,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 1d20+5"
    ],
    "skills": [
      [
        "Atletismo",
        "2d20+5"
      ],
      [
        "Intimidação",
        "1d20+5"
      ],
      [
        "Ocultismo",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CORRENTE FARPADA",
        "test": "2d20+5",
        "damage": "1d8+10 corte"
      },
      {
        "type": "PADRÃO",
        "name": "RITUAL",
        "effect": "Armadura de Sangue: aumenta a Defesa. Esfolar Discente: resolve dano paranormal em área no RPG."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Investido": {
    "pdfPage": 29,
    "vd": 80,
    "pv": 90,
    "defense": 23,
    "attributes": {
      "AGI": 1,
      "FOR": 3,
      "INT": 2,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "2d20+10"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "2d20+10"
      ]
    ],
    "senses": [
      "Percepção 2d20+10 | Iniciativa 3d20+5"
    ],
    "skills": [
      [
        "Atletismo",
        "3d20+10"
      ],
      [
        "Intimidação",
        "2d20+10"
      ],
      [
        "Ocultismo",
        "2d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CUTELO",
        "test": "4d20+15",
        "damage": "1d6+15 corte"
      },
      {
        "type": "PADRÃO",
        "name": "RITUAL",
        "effect": "Rituais de dano, recuperação de aliados e proteção: Descarnar, Esfolar e Armadura de Sangue (discente), além de Transfusão Vital."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Apóstolo do Sangue": {
    "pdfPage": 30,
    "vd": 200,
    "pv": 300,
    "defense": 30,
    "attributes": {
      "AGI": 2,
      "FOR": 4,
      "INT": 2,
      "PRE": 3,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "3d20+15"
      ],
      [
        "Reflexos",
        "2d20+10"
      ],
      [
        "Vontade",
        "3d20+15"
      ]
    ],
    "senses": [
      "Percepção 3d20+15 | Iniciativa 2d20+10 | Percepção às cegas"
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+15"
      ],
      [
        "Intimidação",
        "3d20+15"
      ],
      [
        "Ocultismo",
        "2d20+15"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MARRETA SANGUINÁRIA",
        "test": "4d20+20",
        "damage": "4d10+30 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "RITUAL",
        "effect": "Rituais disponíveis: Descarnar, Esfolar, Hemofagia, Transfusão Vital, Vomitar Pestes e Armadura de Sangue. Versões: conferir ficha."
      },
      {
        "type": "LIVRE",
        "name": "RITUAIS ACELERADOS",
        "effect": "Uma vez por rodada, pode usar como ação livre uma conjuração que normalmente exige ação completa ou menor."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Giovanni Opspor": {
    "pdfPage": 33,
    "vd": 80,
    "pv": 70,
    "defense": 23,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 4,
      "PRE": 3,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+10 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Crime",
        "2d20+10"
      ],
      [
        "Enganação",
        "3d20+10"
      ],
      [
        "Furtividade",
        "2d20+10"
      ],
      [
        "Ocultismo",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — REVÓLVER",
        "test": "2d20+5",
        "damage": "2d6+10 balístico"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — FACA",
        "test": "2d20+5",
        "damage": "1d4+10 perfuração"
      },
      {
        "type": "PADRÃO",
        "name": "RITUAL",
        "effect": "Conhecimento e Sangue: rituais de invisibilidade, duplicação, sentidos ampliados, leitura de auras e mudança de aparência."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Mosto": {
    "pdfPage": 35,
    "vd": 60,
    "pv": 100,
    "defense": 20,
    "attributes": {
      "AGI": 1,
      "FOR": 4,
      "INT": 1,
      "PRE": 1,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20"
      ]
    ],
    "senses": [
      "Percepção 1d20 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CUTELO",
        "test": "4d20+10",
        "damage": "1d6+10 corte"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — DESARMADO",
        "test": "4d20+10",
        "damage": "1d4+10 impacto"
      },
      {
        "type": "COMPLETA",
        "name": "SURRA BRUTAL",
        "effect": "Dois ataques de RPG; penalidade de 5 na Defesa até o próximo turno."
      },
      {
        "type": "COMPLETA",
        "name": "TROCAÇÃO JUSTA",
        "effect": "Desafio de RPG: o personagem escolhe entre uma resposta ofensiva e uma resolução defensiva."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Tarrafa": {
    "pdfPage": 37,
    "vd": 60,
    "pv": 80,
    "defense": 21,
    "attributes": {
      "AGI": 3,
      "FOR": 2,
      "INT": 1,
      "PRE": 1,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "1d20"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 3d20+10"
    ],
    "skills": [
      [
        "Acrobacia",
        "3d20+10"
      ],
      [
        "Atletismo",
        "2d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — ARPÃO DO PESCADOR",
        "test": "3d20+10",
        "damage": "1d6+10 perfuração"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — FACA",
        "test": "3d20+10",
        "damage": "1d4+10 perfuração"
      },
      {
        "type": "PADRÃO",
        "name": "ENGOLIR METAL",
        "effect": "Efeito paranormal: consome objeto metálico e PV em troca de bônus nos testes de Força e Agilidade."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Nando Salles": {
    "pdfPage": 39,
    "vd": 20,
    "pv": 35,
    "defense": 16,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 2,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Enganação",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA",
        "test": "2d20+5",
        "damage": "1d12+5 balístico"
      },
      {
        "type": "COMPLETA",
        "name": "ARROGÂNCIA",
        "effect": "Afeta as decisões do personagem na narrativa. Vontade DT 25 resiste."
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Anulado": {
    "pdfPage": 53,
    "vd": 100,
    "pv": 190,
    "defense": 25,
    "attributes": {
      "AGI": 2,
      "FOR": 3,
      "INT": 1,
      "PRE": 1,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+10",
      "Iniciativa 2d20+10",
      "Visão no escuro"
    ],
    "presence": "DT 20 4d6 mental NEX 45% é imune",
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — BRAÇOS GROTESCOS",
        "test": "3d20+15",
        "damage": "1d8+10 impacto",
        "effect": "Dois ataques corpo a corpo no RPG; Golpes Anulados permite dividi-los entre alvos."
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDA ASQUEROSA",
        "test": "3d20+15",
        "damage": "1d10+10 Sangue",
        "effect": "Ataque de mordida corpo a corpo."
      }
    ],
    "abilities": [
      {
        "name": "CORPO OSCILANTE",
        "effect": "Primeiro olhar direto: 2d6 mental. Mirar a criatura implica olhar. Evitar o olhar impede o efeito, mas reduz os testes em um dado."
      },
      {
        "name": "GOLPES ANULADOS",
        "effect": "Pode dividir os ataques entre até três alvos."
      },
      {
        "name": "QUERO O SEU CORPO",
        "effect": "Falha ao atacá-lo: Reflexos DT 25 evita agarrado. Se iniciar seu turno mantendo o alvo agarrado, aplica 4d10 de Sangue e recupera metade do dano em PV."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Arara-vermelha": {
    "pdfPage": 25,
    "vd": 10,
    "pv": 8,
    "defense": 12,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 0,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "3m",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 Iniciativa 2d20+5"
    ],
    "extraMovement": [
      "voo: 9m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — BICADA",
        "test": "2d20+5",
        "damage": "1d6+2 perfuração ARRANHÃO Corpo"
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Arara-devorada": {
    "pdfPage": 26,
    "vd": 80,
    "pv": 120,
    "defense": 21,
    "attributes": {
      "AGI": 3,
      "FOR": 2,
      "INT": 0,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "2d20"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 3d20+10"
    ],
    "presence": "DT 20 3d8 mental NEX 40% é imune",
    "resistances": [
      "Balístico, impacto e perfuração 5, Sangue 10"
    ],
    "weaknesses": [
      "Morte"
    ],
    "extraMovement": [
      "voo: 12m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — BICADA",
        "test": "3d20+5",
        "damage": "1d8+5 perfuração"
      },
      {
        "type": "LIVRE",
        "name": "AGARRÃO",
        "test": "3d20+7",
        "effect": "Um acerto com o ataque correspondente permite tentar Agarrar no RPG."
      },
      {
        "type": "COMPLETA",
        "name": "PENAS AFIADAS",
        "effect": "Efeito paranormal de penas: dano em área no tabuleiro."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Arara-infernal": {
    "pdfPage": 27,
    "vd": 120,
    "pv": 220,
    "defense": 26,
    "attributes": {
      "AGI": 4,
      "FOR": 2,
      "INT": 0,
      "PRE": 2,
      "VIG": 3
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "4d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 4d20+10"
    ],
    "presence": "DT 23 4d6 mental NEX 50% é imune",
    "resistances": [
      "Balístico, impacto e perfuração 10, Sangue 20"
    ],
    "weaknesses": [
      "Morte"
    ],
    "extraMovement": [
      "voo: 15m"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — BICADA",
        "test": "4d20+10",
        "damage": "1d10+10 perfuração"
      },
      {
        "type": "LIVRE",
        "name": "AGARRÃO",
        "test": "4d20+12",
        "effect": "Acerto com o ataque correspondente permite tentar Agarrar usando o teste próprio."
      },
      {
        "type": "MOVIMENTO",
        "name": "MASTIGAR",
        "effect": "Dano de Sangue contra alvo já agarrado no RPG. Fortitude DT 23 reduz o efeito."
      },
      {
        "type": "COMPLETA",
        "name": "PENAS AFIADAS",
        "effect": "Ação completa: manifestação paranormal de penas que afeta personagens na área."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Jaguatirica": {
    "pdfPage": 29,
    "vd": 10,
    "pv": 16,
    "defense": 13,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 0,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "12m",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 2d20+5"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDA",
        "test": "2d20+5",
        "damage": "1d6+2 corte ARRANHAR Corpo"
      },
      {
        "type": "MOVIMENTO",
        "name": "PULO DO GATO",
        "effect": "No mesmo turno, combinar salto e ataque concede um dado adicional de dano. A execução pode variar contra alvo desprevenido."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Felino-devorado": {
    "pdfPage": 30,
    "vd": 80,
    "pv": 140,
    "defense": 23,
    "attributes": {
      "AGI": 3,
      "FOR": 2,
      "INT": 0,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "12m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "2d20"
      ]
    ],
    "senses": [
      "Percepção 2d20+10 | Iniciativa 3d20+10"
    ],
    "presence": "DT 20 3d8 mental NEX 40% é imune",
    "resistances": [
      "Balístico, impacto e perfuração 5, Sangue 10"
    ],
    "weaknesses": [
      "Morte"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDAS",
        "test": "3d20+10",
        "damage": "1d8+5 corte"
      },
      {
        "type": "MOVIMENTO",
        "name": "PULO DO FELINO",
        "effect": "Salto seguido da ação Agredir correspondente no mesmo turno: +1d8 de dano."
      },
      {
        "type": "PADRÃO",
        "name": "CHICOTADA PERFURANTE",
        "effect": "Dano de Sangue, deslocamento forçado e condição caído no tabuleiro."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Felino-infernal": {
    "pdfPage": 31,
    "vd": 120,
    "pv": 230,
    "defense": 28,
    "attributes": {
      "AGI": 4,
      "FOR": 2,
      "INT": 0,
      "PRE": 2,
      "VIG": 3
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "4d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+10 | Iniciativa 4d20+10"
    ],
    "presence": "DT 23 4d6 mental NEX 50% é imune",
    "resistances": [
      "Balístico, impacto e perfuração 10, Sangue 20"
    ],
    "weaknesses": [
      "Morte"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDAS",
        "test": "4d20+10",
        "damage": "2d8+5 corte"
      },
      {
        "type": "MOVIMENTO",
        "name": "PULO DO FELINO",
        "effect": "Salto: pode acrescentar +2d8 ao dano do ataque no mesmo turno."
      },
      {
        "type": "PADRÃO",
        "name": "BOCA DA LOUCURA",
        "effect": "Reflexos DT 23 evita a condição agarrado e o dano paranormal físico e mental."
      },
      {
        "type": "PADRÃO",
        "name": "CHICOTADA PERFURANTE",
        "effect": "Dano de Sangue com deslocamento forçado e condições caído e sangrando no RPG."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Jonas Aguiar": {
    "pdfPage": 38,
    "vd": 80,
    "pv": 120,
    "defense": 21,
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Adestramento",
        "2d20+5"
      ],
      [
        "Atletismo",
        "3d20+10"
      ],
      [
        "Crime",
        "2d20+5"
      ],
      [
        "Enganação",
        "2d20+5"
      ],
      [
        "Furtividade",
        "2d20+5"
      ],
      [
        "Investigação",
        "1d20+5"
      ],
      [
        "Pilotagem",
        "2d20+5"
      ],
      [
        "Sobrevivência",
        "1d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — REVÓLVER",
        "test": "2d20+10",
        "damage": "2d6+10 balístico"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MACHADO",
        "test": "3d20+10",
        "damage": "1d8+10 corte"
      },
      {
        "type": "REAÇÃO",
        "name": "REVIDAR",
        "effect": "Uma vez por rodada, pode usar um ataque de RPG como reação à falha de um ataque contra ele."
      },
      {
        "type": "LIVRE",
        "name": "GOLPE",
        "effect": "Uma vez por rodada, +5 no teste de ataque e no dano da ação correspondente."
      },
      {
        "type": "PADRÃO",
        "name": "INTENÇÃO ASSASSINA",
        "effect": "Alterna para Mutilador Noturno, que possui ficha própria."
      },
      {
        "type": "PADRÃO",
        "name": "PREDADOR DE SANGUE",
        "effect": "Identificação paranormal por odor: concede um dado adicional nos testes associados ao alvo."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Colosso": {
    "pdfPage": 45,
    "vd": 140,
    "pv": 280,
    "defense": 31,
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+15"
      ],
      [
        "Reflexos",
        "1d20+10"
      ],
      [
        "Vontade",
        "1d20+10"
      ]
    ],
    "senses": [
      "Percepção 1d20+10 | Iniciativa 1d20+10"
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+15"
      ],
      [
        "Intimidação",
        "1d20+15"
      ],
      [
        "Pilotagem",
        "1d20+15"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "4d20+15",
        "damage": "4d6+20 impacto"
      },
      {
        "type": "REAÇÃO",
        "name": "IMPLOSÃO ATMOSFÉRICA",
        "effect": "Uma vez por rodada, acerto contra alvo agarrado acrescenta dano de Energia e pode causar atordoamento. Fortitude DT 24 evita a condição."
      },
      {
        "type": "LIVRE",
        "name": "GOLPES DE JAULA",
        "effect": "Uma vez por rodada, um acerto permite um ataque adicional ou uma manobra de RPG."
      },
      {
        "type": "PADRÃO",
        "name": "INTENÇÃO ASSASSINA",
        "effect": "Retorna à ficha de Dalmo Magno; deve descansar antes de ativar Colosso novamente."
      },
      {
        "type": "REAÇÃO",
        "name": "CAMPO DE PRESSÃO",
        "effect": "Uma vez por rodada, pode reagir a um efeito de dano com RD 15 contra ele."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Jae": {
    "pdfPage": 50,
    "vd": 80,
    "pv": 100,
    "defense": 22,
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 3d20+10"
    ],
    "skills": [
      [
        "Acrobacia",
        "3d20+5"
      ],
      [
        "Atletismo",
        "2d20+5"
      ],
      [
        "Crime",
        "3d20+10"
      ],
      [
        "Enganação",
        "1d20+10"
      ],
      [
        "Furtividade",
        "3d20+10"
      ],
      [
        "Investigação",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "3d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PUNHAL",
        "test": "3d20+10",
        "damage": "2d4+10 perfuração"
      },
      {
        "type": "REAÇÃO",
        "name": "ESQUIVA TÁTICA",
        "effect": "Uma vez por rodada, reação a um ataque: +10 na Defesa."
      },
      {
        "type": "REAÇÃO",
        "name": "PERITO",
        "effect": "Uma vez por rodada, acrescenta 1d8 ao resultado de um teste de perícia treinada."
      },
      {
        "type": "LIVRE",
        "name": "ASSASSINATO FURTIVO",
        "effect": "Uma vez por rodada, +3d8 de dano no RPG contra alvo desprevenido ou flanqueado."
      },
      {
        "type": "LIVRE",
        "name": "PUNHAL X",
        "effect": "Uma vez por rodada, pode aplicar desprevenido durante o ataque. Se houver dano, também aplica cegueira temporária. A duração depende do limite da cena."
      },
      {
        "type": "PADRÃO",
        "name": "INTENÇÃO ASSASSINA",
        "effect": "Alterna para X, que possui ficha própria."
      },
      {
        "type": "COMPLETA",
        "name": "ZONA DOS SUSSURROS",
        "effect": "Cria uma zona no cenário de RPG com bônus de ataque e movimentação furtiva previstos na ficha. Limite: três zonas."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Labirinto": {
    "pdfPage": 61,
    "vd": 80,
    "pv": 120,
    "defense": 20,
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+5 | Iniciativa 1d20+5"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA COM ANTENA",
        "test": "1d20+5",
        "damage": "1d8+10 impacto"
      }
    ]
  },
  "Arquivos Secretos — Março::Argano": {
    "pdfPage": 51,
    "vd": 100,
    "pv": 120,
    "defense": 26,
    "attributes": {
      "AGI": 1,
      "FOR": 4,
      "INT": 1,
      "PRE": 0,
      "VIG": 4
    },
    "movement": "9M",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "4d20+10"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "–2d20"
      ]
    ],
    "senses": [
      "Percepção –2d20 | Iniciativa 1d20+5"
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+10"
      ]
    ],
    "resistances": [
      "Balístico, impacto, perfuração 5, Sangue 10"
    ],
    "weaknesses": [
      "Morte"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MAÇA PESADA",
        "test": "4d20+15",
        "damage": "4d8+20 perfuração"
      },
      {
        "type": "REAÇÃO",
        "name": "GUARDIÃO",
        "effect": "Uma vez por rodada, se estiver perto de Escarlata, pode receber o dano destinado a ela."
      },
      {
        "type": "PADRÃO",
        "name": "ERGUER MAÇA",
        "effect": "Preparação necessária para usar Golpe Arrasador no RPG."
      },
      {
        "type": "PADRÃO",
        "name": "GOLPE ARRASADOR",
        "effect": "Dano de perfuração no RPG; requer Erguer Maça. Fortitude DT 21 reduz o resultado."
      },
      {
        "type": "COMPLETA",
        "name": "ESMAGAR OSSOS",
        "effect": "Ação completa: dano no RPG e possível condição fraco. Reflexos DT 21 reduz o efeito."
      }
    ]
  },
  "Arquivos Secretos — Março::Chispa": {
    "pdfPage": 57,
    "vd": 100,
    "pv": 90,
    "defense": 26,
    "attributes": {
      "AGI": 3,
      "FOR": 1,
      "INT": 4,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "15M",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "1d20+10"
      ]
    ],
    "senses": [
      "Percepção 1d20+10 | Iniciativa 3d20+5"
    ],
    "skills": [
      [
        "Pilotagem",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "4d20+10"
      ]
    ],
    "resistances": [
      "Balístico, impacto, perfuração 5, Sangue 10"
    ],
    "weaknesses": [
      "Morte"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TIRO DE ESCOPETA",
        "test": "3d20+15",
        "damage": "6d6+20 balístico"
      },
      {
        "type": "REAÇÃO",
        "name": "ACELERAR",
        "effect": "Uma vez por rodada, reação: +5 na Defesa e nos testes de resistência contra o efeito que a motivou."
      },
      {
        "type": "PADRÃO",
        "name": "GRANADA FLAMEJANTE",
        "effect": "Dano de fogo em área no RPG. Reflexos DT 21 reduz o dano e evita a condição em chamas."
      },
      {
        "type": "COMPLETA",
        "name": "INVESTIDA COM LANÇA",
        "effect": "Ação completa de RPG; o alvo escolhe a opção de resistência."
      }
    ]
  },
  "Arquivos Secretos — Abril::Assistente de Produção": {
    "pdfPage": 55,
    "vd": 40,
    "pv": 20,
    "defense": 14,
    "attributes": {
      "AGI": 1,
      "FOR": 1,
      "INT": 3,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 1d20+5"
    ],
    "skills": [
      [
        "Ciências",
        "3d20+5"
      ],
      [
        "Investigação",
        "3d20+5"
      ],
      [
        "Ocultismo",
        "3d20+5"
      ],
      [
        "Profissão",
        "3d20+5"
      ],
      [
        "Tecnologia",
        "3d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "1d20+5",
        "damage": "1d4+5 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA",
        "test": "1d20+5",
        "damage": "1d12+5 balístico"
      }
    ]
  },
  "Arquivos Secretos — Abril::Produtor": {
    "pdfPage": 56,
    "vd": 80,
    "pv": 100,
    "defense": 20,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 2,
      "PRE": 1,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "2d20+10"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 Iniciativa 2d20+10"
    ],
    "skills": [
      [
        "Atletismo",
        "2d20+10"
      ],
      [
        "Crime",
        "2d20+10"
      ],
      [
        "Ocultismo",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MARTELO METEORO USB",
        "test": "2d20+10",
        "damage": "1d12+10 impacto ou Energia"
      }
    ]
  },
  "Arquivos Secretos — Abril::Diretor": {
    "pdfPage": 57,
    "vd": 200,
    "pv": 280,
    "defense": 28,
    "attributes": {
      "AGI": 3,
      "FOR": 3,
      "INT": 3,
      "PRE": 4,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+15"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "4d20+15"
      ]
    ],
    "senses": [
      "Percepção 4d20+15 Iniciativa 3d20+10"
    ],
    "skills": [
      [
        "Atletismo",
        "3d20+15"
      ],
      [
        "Crime",
        "3d20+10"
      ],
      [
        "Enganação",
        "4d20+15"
      ],
      [
        "Intimidação",
        "4d20+15"
      ],
      [
        "Ocultismo",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "3d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MURRO ELETRIFICADO",
        "test": "3d20+20",
        "damage": "4d8+20 eletricidade"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — CARGA ELETRIFICADA",
        "test": "3d20+20",
        "damage": "4d8+20 eletricidade"
      }
    ]
  },
  "Arquivos Secretos — Abril::Simulacro": {
    "pdfPage": 61,
    "vd": 32,
    "pv": 70,
    "defense": 10,
    "attributes": {
      "AGI": 1,
      "INT": 1,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "0m",
    "size": "MINÚSCULO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 1d20+5"
    ],
    "presence": "DT 15 2d6 mental NEX 30%+ é imune",
    "immunities": [
      "Dano (exceto Conhecimento)"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "actions": [
      {
        "type": "MOVIMENTO",
        "name": "SALTAR",
        "effect": "Teletransporte sobrenatural para um aparelho eletrônico do cenário. O alcance depende da forma utilizada; confira a regra dessa forma."
      },
      {
        "type": "PADRÃO",
        "name": "PERTURBAÇÃO DIGITAL",
        "effect": "Efeito paranormal que altera a percepção e as experiências digitais do personagem na narrativa."
      }
    ]
  },
  "Arquivos Secretos — Maio::Hospedeiro Parasitado": {
    "pdfPage": 36,
    "vd": 20,
    "pv": 10,
    "defense": 15,
    "attributes": {
      "AGI": 1,
      "FOR": 1,
      "INT": 1,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 1d20+5"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "1d20+5",
        "damage": "1d4+5 impacto HOSPEDEIRO PARASITADO"
      }
    ]
  },
  "Arquivos Secretos — Maio::Hospedeiro Aflorado": {
    "pdfPage": 38,
    "vd": 60,
    "pv": 100,
    "defense": 25,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 1,
      "PRE": 2,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20"
      ]
    ],
    "senses": [
      "Percepção 2d20 | Iniciativa 2d20+5 Percepção às cegas, Visão no escuro"
    ],
    "presence": "DT 19 3d6 mental NEX 35% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 5, Conhecimento, Energia e químico 10"
    ],
    "weaknesses": [
      "Fogo, frio e Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "2d20+10",
        "damage": "1d6+5 impacto"
      },
      {
        "type": "MOVIMENTO",
        "name": "DISPARADA ERRANTE",
        "effect": "Movimenta-se pelo dobro do deslocamento; Acrobacia DT 20 evita a condição caído."
      },
      {
        "type": "PADRÃO",
        "name": "GUINCHO GUTURAL",
        "effect": "Dano sonoro em área de Conhecimento e Energia no RPG. Hospedeiros e Alheios são imunes."
      }
    ]
  },
  "Arquivos Secretos — Maio::Interflorado": {
    "pdfPage": 39,
    "vd": 40,
    "pv": 70,
    "defense": 19,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 1,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "9m",
    "size": "PEQUENO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 2d20+5 Visão no escuro"
    ],
    "skills": [
      [
        "Acrobacia",
        "2d20+5"
      ],
      [
        "Atletismo",
        "2d20+5"
      ],
      [
        "Furtividade",
        "2d20+10"
      ]
    ],
    "presence": "DT 15 2d8 mental NEX 30% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 5, Conhecimento, Energia e químico 10"
    ],
    "weaknesses": [
      "Fogo, frio e Sangue"
    ],
    "actions": [
      {
        "type": "MOVIMENTO",
        "name": "CONTORCER PERTURBADOR",
        "effect": "Durante o movimento, um efeito paranormal causa dano mental ao alvo."
      },
      {
        "type": "PADRÃO",
        "name": "GUINCHO GUTURAL",
        "effect": "Dano sonoro em área de Conhecimento e Energia no RPG. Hospedeiros e Alheios são imunes."
      },
      {
        "type": "COMPLETA",
        "name": "INCUBAR",
        "effect": "Uso diário: reduz a SAN máxima do hospedeiro. A quantidade reduzida e o limite de manifestações não constam neste resumo.",
        "sourcePdfPages": [
          39
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "COMPLETA",
        "name": "INVESTIDA SUFOCANTE",
        "effect": "Deslocamento especial no tabuleiro, seguido de tentativa de Agarrar um personagem ou animal do cenário. Distância a conferir.",
        "sourcePdfPages": [
          39
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Maio::Fummu": {
    "pdfPage": 41,
    "vd": 100,
    "pv": 200,
    "defense": 25,
    "attributes": {
      "AGI": 3,
      "FOR": 2,
      "INT": 2,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 3d20+10 Visão no escuro"
    ],
    "skills": [
      [
        "Atletismo",
        "2d20+10"
      ],
      [
        "Furtividade",
        "3d20+10"
      ]
    ],
    "presence": "DT 21 4d6 mental NEX 45% é imune",
    "immunities": [
      "Fogo"
    ],
    "resistances": [
      "Balístico, corte, impacto e perfuração 10, Conhecimento, Energia e químico 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TOQUE ÁCIDO",
        "test": "3d20+15",
        "damage": "2d10+10 químico"
      },
      {
        "type": "MOVIMENTO",
        "name": "CINTILAÇÃO ESTELAR",
        "effect": "Uma vez por rodada, se não estiver agarrado, teletransporta-se para espaço livre próximo."
      },
      {
        "type": "PADRÃO",
        "name": "ACIONAR EXPLOSÃO",
        "effect": "Efeito paranormal de dano em área no RPG. Consulte a regra do objeto para os detalhes não informados neste resumo."
      },
      {
        "type": "PADRÃO",
        "name": "CHAMA VIRIDENTE",
        "effect": "Dano de fogo paranormal e possível condição em chamas. Reflexos DT 21 reduz o efeito; valor do dano a conferir.",
        "sourcePdfPages": [
          41
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Maio::Doppelganger Civil": {
    "pdfPage": 42,
    "vd": 20,
    "pv": 14,
    "defense": 14,
    "attributes": {
      "AGI": 1,
      "FOR": 1,
      "INT": 3,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "1d20"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 1d20 Visão no escuro"
    ],
    "skills": [
      [
        "Atualidades",
        "3d20+5"
      ],
      [
        "Ciências",
        "3d20+5"
      ],
      [
        "Crime",
        "1d20+5"
      ],
      [
        "Enganação",
        "2d20+5"
      ],
      [
        "Furtividade",
        "1d20+5"
      ],
      [
        "Pilotagem",
        "1d20+5"
      ],
      [
        "Profissão",
        "3d20+5"
      ],
      [
        "Religião",
        "2d20+5"
      ],
      [
        "Sobrevivência",
        "3d20+5"
      ],
      [
        "Tecnologia",
        "3d20+5"
      ]
    ],
    "presence": "DT 15 1d6 mental NEX 20% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 5, Conhecimento e Energia 10"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "1d20+5",
        "damage": "1d4+2 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA DE PLASMA",
        "test": "1d20+5",
        "damage": "2d6+2 Energia"
      },
      {
        "type": "MOVIMENTO",
        "name": "ASSUMIR FORMA MONSTRUOSA",
        "effect": "Revela sua natureza sobrenatural e passa a utilizar a forma monstruosa correspondente."
      }
    ]
  },
  "Arquivos Secretos — Maio::Doppelganger Combatente": {
    "pdfPage": 43,
    "vd": 60,
    "pv": 70,
    "defense": 19,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 3,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 2d20+5 Visão no escuro"
    ],
    "skills": [
      [
        "Atletismo",
        "2d20+5"
      ],
      [
        "Ciências",
        "3d20+5"
      ],
      [
        "Crime",
        "2d20+5"
      ],
      [
        "Enganação",
        "2d20+5"
      ],
      [
        "Furtividade",
        "2d20+5"
      ],
      [
        "Pilotagem",
        "2d20+5"
      ],
      [
        "Religião",
        "2d20+5"
      ],
      [
        "Sobrevivência",
        "3d20+5"
      ],
      [
        "Tecnologia",
        "3d20+5"
      ]
    ],
    "presence": "DT 20 3d6 mental NEX 35% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 10, Conhecimento e Energia 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "2d20+10",
        "damage": "1d10+5 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA DE PLASMA",
        "test": "2d20+10",
        "damage": "2d6+5 Energia"
      },
      {
        "type": "REAÇÃO",
        "name": "PROTEGER",
        "effect": "Uma vez por rodada, pode receber um efeito negativo que atingiria um aliado adjacente."
      },
      {
        "type": "LIVRE",
        "name": "ESPECIALISTA EM MANOBRAS",
        "test": "2d20+12",
        "effect": "Uma vez por rodada, após um acerto desarmado, pode tentar uma manobra de combate como ação livre."
      },
      {
        "type": "MOVIMENTO",
        "name": "ASSUMIR FORMA",
        "effect": "Permite assumir a forma alternativa do Doppelganger. Os dados dessa forma pertencem à ficha correspondente."
      }
    ]
  },
  "Arquivos Secretos — Maio::Doppelganger Cultista": {
    "pdfPage": 44,
    "vd": 160,
    "pv": 240,
    "defense": 28,
    "attributes": {
      "AGI": 3,
      "FOR": 2,
      "INT": 3,
      "PRE": 4,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "4d20+10"
      ]
    ],
    "senses": [
      "Percepção 4d20+10 | Iniciativa 3d20+10 Visão no escuro"
    ],
    "skills": [
      [
        "Artes",
        "4d20+10"
      ],
      [
        "Ciências",
        "3d20+10"
      ],
      [
        "Crime",
        "3d20+10"
      ],
      [
        "Diplomacia",
        "4d20+10"
      ],
      [
        "Enganação",
        "4d20+10"
      ],
      [
        "Furtividade",
        "3d20+10"
      ],
      [
        "Intimidação",
        "4d20+10"
      ],
      [
        "Ocultismo",
        "3d20+10"
      ],
      [
        "Pilotagem",
        "3d20+10"
      ],
      [
        "Religião",
        "4d20+10"
      ],
      [
        "Sobrevivência",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "3d20+10"
      ]
    ],
    "presence": "DT 25 4d8 mental NEX 55% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 10, Conhecimento e Energia 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "Padrão",
        "name": "Agredir — Pancada",
        "test": "2d20+10",
        "damage": "1d4+5 impacto"
      },
      {
        "type": "Padrão",
        "name": "Agredir — Pistola de Plasma",
        "test": "3d20+10",
        "damage": "2d6+10 Energia"
      },
      {
        "type": "Movimento",
        "name": "Assumir Forma Monstruosa",
        "effect": "Revela a forma alternativa da criatura quando ameaçado."
      },
      {
        "type": "Padrão",
        "name": "Ritual — Enfeitiçar (normal ou discente)",
        "effect": "Versão normal: torna o alvo prestativo. Versão discente: sugere uma ação dentro dos limites narrativos do ritual. Resistência: Vontade."
      },
      {
        "type": "Padrão",
        "name": "Ritual — Invadir Mente (discente)",
        "effect": "Permite escolher dano mental paranormal ou ligação telepática. Os valores e as condições de cada opção precisam de consulta.",
        "sourcePdfPages": [
          45
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "Padrão",
        "name": "Ritual — Perturbação (discente)",
        "effect": "Ordem paranormal que dura uma rodada. Vontade pode impedir o efeito; DT a conferir.",
        "sourcePdfPages": [
          45
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "Padrão",
        "name": "Ritual — Tela de Ruído (discente)",
        "effect": "Recebe 60 PV temporários aplicáveis aos tipos físicos de dano previstos pelo ritual durante a cena.",
        "sourcePdfPages": [
          45
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ],
    "abilities": [
      {
        "name": "Rituais",
        "effect": "Utiliza os rituais listados com DT 23 e limite de 6 PE por conjuração."
      }
    ]
  },
  "Arquivos Secretos — Maio::Doppelganger Monstruoso": {
    "pdfPage": 42,
    "variant": true,
    "description": "Forma alternativa, não uma criatura com ficha independente. A transformação se aplica ao doppelganger utilizado como base (Civil, Combatente ou Cultista).",
    "abilities": [
      {
        "name": "Forma monstruosa",
        "effect": "Ao transformar-se, recebe +10 PV máximos e atuais, +2 Defesa, +5 nos testes, +5 nas rolagens de dano e +2 nas DT de ações e habilidades."
      }
    ]
  },
  "Arquivos Secretos — Maio::Rastropoda": {
    "pdfPage": 49,
    "vd": 140,
    "pv": 200,
    "defense": 31,
    "attributes": {
      "AGI": 2,
      "FOR": 2,
      "INT": 1,
      "PRE": 3,
      "VIG": 4
    },
    "movement": "12m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "4d20+10"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+10 | Iniciativa 2d20+5 Visão no escuro"
    ],
    "presence": "DT 24 4d8 mental NEX 50% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 10, Conhecimento, Energia, fogo e químico 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TOQUE ÁCIDO",
        "test": "2d20+15",
        "damage": "5d8+15 químico"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GOSMA PLASMÁTICA",
        "test": "2d20+15",
        "damage": "4d10+15 Energia"
      },
      {
        "type": "LIVRE",
        "name": "AGARRÃO CORROSIVO",
        "test": "2d20+17",
        "effect": "Uma vez por rodada, após acertar seu toque paranormal, pode tentar Agarrar; o alvo sofre dano químico de jogo.",
        "sourcePdfPages": [
          49
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "LIVRE",
        "name": "RASTRO PESTILENTO",
        "effect": "Durante o movimento, cria uma zona paranormal de efeito químico por uma rodada. Área e efeito específico a conferir.",
        "sourcePdfPages": [
          49
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "MOVIMENTO",
        "name": "RASTRO DESLIZANTE",
        "effect": "Move-se em linha reta no tabuleiro por até duas vezes seu deslocamento."
      },
      {
        "type": "PADRÃO",
        "name": "FUMOCINESE",
        "effect": "Altera uma área de fumaça por efeito paranormal, afetando mentalmente os personagens presentes. Resolução a conferir.",
        "sourcePdfPages": [
          49
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "PADRÃO",
        "name": "TELECINESE DE PLASMA",
        "effect": "Efeito paranormal sobre alvo elegível, permitindo deslocá-lo em rodadas seguintes. Critérios de elegibilidade e distância a conferir.",
        "sourcePdfPages": [
          49
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Maio::Memoflígico": {
    "pdfPage": 51,
    "vd": 200,
    "pv": 400,
    "defense": 38,
    "attributes": {
      "AGI": 3,
      "INT": 3,
      "PRE": 4,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+10"
      ],
      [
        "Reflexos",
        "3d20+15"
      ],
      [
        "Vontade",
        "4d20+15"
      ]
    ],
    "senses": [
      "Percepção 4d20+15 | Iniciativa 3d20+15 Percepção às cegas, Visão no escuro"
    ],
    "presence": "DT 29 6d6 mental NEX 65% é imune",
    "resistances": [
      "Balístico, corte, impacto e perfuração 10, Conhecimento e Energia 20"
    ],
    "weaknesses": [
      "Sangue"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — TOQUE PSICÔNICO",
        "test": "3d20+25",
        "damage": "6d6 mental"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — RAIO PSICÔNICO",
        "test": "3d20+25",
        "damage": "6d6 mental"
      },
      {
        "type": "MOVIMENTO",
        "name": "TELETRANSPORTE PSICÔNICO",
        "effect": "Enquanto incorpóreo e invisível, teletransporta-se para um espaço desocupado dentro de seu alcance."
      },
      {
        "type": "PADRÃO",
        "name": "MANIPULAÇÃO PSICÔNICA",
        "effect": "Permite escolher entre efeitos mentais sobre um personagem, incluindo dano mental. Opções e valores a conferir.",
        "sourcePdfPages": [
          51
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Junho::Alice Cruzes": {
    "pdfPage": 28,
    "vd": 40,
    "pv": 30,
    "defense": 18,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 4,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20+10"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 2d20"
    ],
    "skills": [
      [
        "Diplomacia",
        "2d20+10"
      ],
      [
        "Enganação",
        "2d20+10"
      ],
      [
        "Intimidação",
        "2d20+5"
      ],
      [
        "Intuição",
        "2d20+5"
      ],
      [
        "Medicina",
        "4d20+5"
      ],
      [
        "Tática",
        "4d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA",
        "test": "2d20+5",
        "damage": "1d12+5 balístico"
      },
      {
        "type": "REAÇÃO",
        "name": "REENCONTRO",
        "effect": "Ao chegar a zero PV, ativa dano em área no RPG. Reflexos DT 15 reduz o efeito. Valor e alcance a conferir.",
        "sourcePdfPages": [
          28
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "MOVIMENTO",
        "name": "COORDENAR EQUIPE",
        "effect": "Oferece +5 a um teste de aliado no turno seguinte quando este segue uma instrução pertinente."
      },
      {
        "type": "PADRÃO",
        "name": "RECURSOS HUMANOS",
        "effect": "Evento narrativo de área associado à perda de um aliado NPC. Consulte a ficha para resolver o efeito.",
        "sourcePdfPages": [
          28
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Junho::Ketan Arjuna": {
    "pdfPage": 33,
    "vd": 100,
    "pv": 90,
    "defense": 20,
    "attributes": {
      "AGI": 4,
      "FOR": 3,
      "INT": 2,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "4d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 | Iniciativa 4d20+10"
    ],
    "skills": [
      [
        "Atletismo",
        "3d20+10"
      ],
      [
        "Intimidação",
        "2d20+10"
      ],
      [
        "Tática",
        "2d20+10"
      ],
      [
        "Tecnologia",
        "2d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — REVÓLVER",
        "test": "4d20+10",
        "damage": "3d6+10 balístico"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MACHADINHA",
        "test": "3d20+10",
        "damage": "2d6+10 corte"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PUNHALADA",
        "test": "3d20+10",
        "damage": "2d4+10 perfuração"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PUNHO DE AÇO",
        "test": "3d20+10",
        "damage": "2d10+10 impacto mais"
      },
      {
        "type": "REAÇÃO",
        "name": "ATIRAR E FATIAR",
        "effect": "Dois tipos de ataque contra o mesmo alvo na rodada: um dado adicional de dano no ataque correspondente. Tipos e dado a conferir.",
        "sourcePdfPages": [
          33
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "REAÇÃO",
        "name": "COICE",
        "effect": "O ataque especial também reduz os PV da prótese fictícia em metade do dano causado."
      },
      {
        "type": "REAÇÃO",
        "name": "DEFESA IMPROVISADA",
        "effect": "Uma vez por rodada, redireciona o dano de um ataque para os PV de sua prótese."
      },
      {
        "type": "PADRÃO",
        "name": "REPARO NA HORA",
        "effect": "Recupera 10 PV da prótese fictícia por meio da ação de reparo."
      }
    ]
  },
  "Arquivos Secretos — Junho::Laila Verdante": {
    "pdfPage": 37,
    "vd": 80,
    "pv": 70,
    "defense": 19,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 3,
      "PRE": 4,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "4d20+10"
      ]
    ],
    "senses": [
      "Percepção 4d20+10 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Enganação",
        "4d20+10"
      ],
      [
        "Furtividade",
        "2d20+10"
      ],
      [
        "Intuição",
        "4d20+10"
      ],
      [
        "Ocultismo",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "3d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — ARREMESSO DE AGULHA",
        "test": "2d20+10",
        "damage": "1d4+5 Perfuração"
      },
      {
        "type": "REAÇÃO",
        "name": "SEDAR",
        "effect": "Um acerto do ataque correspondente pode impor a condição esmorecido, exclusivamente como efeito de RPG."
      }
    ]
  },
  "Arquivos Secretos — Junho::Dr. Neruda": {
    "pdfPage": 41,
    "vd": 20,
    "pv": 15,
    "defense": 14,
    "attributes": {
      "AGI": 2,
      "FOR": 0,
      "INT": 3,
      "PRE": 2,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20+5 Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Ciências",
        "3d20+10"
      ],
      [
        "Intuição",
        "2d20+5"
      ],
      [
        "Medicina",
        "3d20+10"
      ],
      [
        "Tecnologia",
        "3d20+10"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — SERINGA",
        "test": "2d20+5",
        "damage": "1d4+5 perfuração"
      },
      {
        "type": "REAÇÃO",
        "name": "VENENO NA SERINGA",
        "effect": "Perda recorrente de PV no RPG. Fortitude DT 15 reduz a duração; quantidade e duração exata a conferir.",
        "sourcePdfPages": [
          41
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "PADRÃO",
        "name": "DOSE EXPERIMENTAL",
        "effect": "Efeito de área de jogo que pode impor enjoado e fraco; Fortitude DT 15 evita."
      }
    ]
  },
  "Arquivos Secretos — Junho::Cientista da Panacea": {
    "pdfPage": 56,
    "vd": 40,
    "pv": 20,
    "defense": 16,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 4,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "senses": [
      "Percepção 1d20+5 | Iniciativa 2d20+5"
    ],
    "skills": [
      [
        "Ciências",
        "4d20+10"
      ],
      [
        "Investigação",
        "4d20+5"
      ],
      [
        "Medicina",
        "4d20+5"
      ],
      [
        "Sobrevivência",
        "4d20+5"
      ],
      [
        "Tecnologia",
        "4d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "1d20+5",
        "damage": "1d4+5 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — INJETAR",
        "test": "1d20+5",
        "effect": "Ataque de RPG com o teste cadastrado e efeito de veneno fictício. Consulte a regra da condição para os detalhes.",
        "sourcePdfPages": [
          56
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Junho::Manda-Chuva da Panacea": {
    "pdfPage": 57,
    "vd": 120,
    "pv": 120,
    "defense": 23,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 3,
      "PRE": 3,
      "VIG": 3
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "3d20+5"
      ],
      [
        "Reflexos",
        "2d20"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "senses": [
      "Percepção 3d20+10 | Iniciativa 2d20"
    ],
    "skills": [
      [
        "Atualidades",
        "3d20+5"
      ],
      [
        "Diplomacia",
        "3d20+10"
      ],
      [
        "Enganação",
        "3d20+10"
      ],
      [
        "Intimidação",
        "3d20+10"
      ],
      [
        "Intuição",
        "3d20+10"
      ],
      [
        "Ocultismo",
        "3d20+5"
      ],
      [
        "NEGOCIADOR",
        "1d20"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "1d20+10",
        "damage": "1d6+5 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA",
        "test": "2d20+10",
        "damage": "2d12+10 balístico"
      },
      {
        "type": "REAÇÃO",
        "name": "SOU MAIS IMPORTANTE",
        "effect": "Uma vez por rodada, pode redirecionar um efeito negativo para um subalterno elegível na cena.",
        "sourcePdfPages": [
          57
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "PADRÃO",
        "name": "CHAMAR REFORÇOS",
        "effect": "Uma vez por cena, acrescenta 1d4+1 seguranças da Panacea à iniciativa imediatamente após o NPC."
      }
    ]
  },
  "Arquivos Secretos — Junho::Segurança da Panacea": {
    "pdfPage": 58,
    "vd": 80,
    "pv": 80,
    "defense": 21,
    "attributes": {
      "AGI": 3,
      "FOR": 3,
      "INT": 1,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIA",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+5"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "senses": [
      "Percepção 2d20 | Iniciativa 3d20+10"
    ],
    "skills": [
      [
        "Atletismo",
        "3d20+10"
      ],
      [
        "Intimidação",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PANCADA",
        "test": "3d20+10",
        "damage": "2d6+10 impacto"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — PISTOLA",
        "test": "3d20+10",
        "damage": "1d12+10 balístico"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — SUBMETRALHADORA",
        "test": "3d20+10",
        "damage": "3d6+10 balístico"
      },
      {
        "type": "LIVRE",
        "name": "AGARRAR",
        "test": "3d20+10",
        "effect": "Após um acerto de pancada, pode tentar a manobra Agarrar com o teste da ficha."
      },
      {
        "type": "MOVIMENTO",
        "name": "DERRUBAR",
        "test": "3d20+10",
        "effect": "Pode tentar a manobra Derrubar contra alvo já agarrado, mantendo a condição anterior."
      },
      {
        "type": "MOVIMENTO",
        "name": "IMOBILIZAR",
        "test": "3d20+10",
        "effect": "Manobra de RPG que exige as condições agarrado e caído no alvo. Pode aplicar paralisado; confira a resolução na referência."
      }
    ]
  },
  "Arquivos Secretos — Junho::Hikikomori": {
    "pdfPage": 60,
    "vd": 20,
    "pv": 35,
    "defense": 16,
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 1,
      "PRE": 1,
      "VIG": 1
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+5"
      ],
      [
        "Vontade",
        "1d20"
      ]
    ],
    "senses": [
      "Percepção 1d20 | Iniciativa 2d20+5"
    ],
    "presence": "DT 14 2d6 mental NEX 25% é imune",
    "resistances": [
      "Energia 5"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — DISPARO INFECTADO",
        "test": "2d20+5",
        "damage": "2d12 eletricidade"
      },
      {
        "type": "PADRÃO",
        "name": "AGREDIR — ESBARRÃO INFECTADO",
        "test": "2d20+5",
        "damage": "2d12 eletricidade"
      },
      {
        "type": "LIVRE",
        "name": "INFECÇÃO",
        "effect": "O dano dos ataques indicados pode aplicar a doença fictícia do Infecticídio; Fortitude DT 14 evita e concede imunidade pela cena.",
        "sourcePdfPages": [
          60,
          61
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "LIVRE",
        "name": "RICOCHETE",
        "effect": "Ao acertar a ação correspondente, pode realizar um deslocamento adicional no tabuleiro."
      }
    ]
  },
  "Arquivos Secretos — Junho::Marca-Passo": {
    "pdfPage": 61,
    "vd": 80,
    "pv": 140,
    "defense": 23,
    "attributes": {
      "AGI": 3,
      "FOR": 3,
      "INT": 1,
      "PRE": 2,
      "VIG": 2
    },
    "movement": "9m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "2d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "2d20"
      ]
    ],
    "senses": [
      "Percepção 2d20 | Iniciativa 3d20+10"
    ],
    "presence": "DT 20 3d8 mental NEX 40% é imune",
    "resistances": [
      "Balístico, corte e perfuração 10, Energia 20"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — GOLPE INFECTADO",
        "test": "3d20+10",
        "damage": "2d12+5 impacto"
      },
      {
        "type": "REAÇÃO",
        "name": "FRENESI ELETRÔNICO",
        "effect": "Reação à Energia paranormal ou a um recurso eletrônico próximo. Inclui deslocamento paranormal e um efeito de jogo; resolução a conferir.",
        "sourcePdfPages": [
          61
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "LIVRE",
        "name": "INFECÇÃO DE EQUIPAMENTO",
        "effect": "Após o dano correspondente, 1d100 pode transformar equipamento em item amaldiçoado de Energia. Faixas da rolagem a conferir.",
        "sourcePdfPages": [
          61
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Junho::Estímulo": {
    "pdfPage": 62,
    "vd": 320,
    "pv": 800,
    "defense": 50,
    "attributes": {
      "AGI": 5,
      "FOR": 0,
      "INT": 5,
      "PRE": 5,
      "VIG": 4
    },
    "movement": "12m",
    "size": "GRANDE",
    "saves": [
      [
        "Fortitude",
        "4d20+15"
      ],
      [
        "Reflexos",
        "5d20+25"
      ],
      [
        "Vontade",
        "5d20+20"
      ]
    ],
    "senses": [
      "Percepção 5d20+20 | Iniciativa 5d20+20"
    ],
    "presence": "DT 8d10 9d6 mental NEX 95% é imune",
    "immunities": [
      "Dano (exceto Conhecimento) e todas as condições"
    ],
    "weaknesses": [
      "Conhecimento"
    ],
    "actions": [
      {
        "type": "MOVIMENTO",
        "name": "SEQUESTRAR SINAL",
        "effect": "Teletransporta-se sobrenaturalmente para espaço em alcance médio junto de um aparelho eletrônico do cenário."
      },
      {
        "type": "PADRÃO",
        "name": "GLITCH",
        "effect": "Distorção paranormal que obriga os seres afetados a testar novamente contra a presença perturbadora da criatura."
      },
      {
        "type": "PADRÃO",
        "name": "RODAR SIMULAÇÃO",
        "effect": "Troca o maior e o menor atributo do alvo apenas para testes, durante a cena. Vontade pode impedir; DT a conferir.",
        "sourcePdfPages": [
          62
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "COMPLETA",
        "name": "IMERGIR",
        "effect": "Avança um estágio do Infecticídio fictício e causa dano de Energia. Teste de resistência e valores a conferir.",
        "sourcePdfPages": [
          62
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "COMPLETA",
        "name": "SEQUESTRO DE ATENÇÃO",
        "effect": "Manifestação hipnótica paranormal que restringe as ações de personagens infectados; Vontade DT 35 resiste.",
        "sourcePdfPages": [
          62
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Junho::Experimento Ssabáka": {
    "pdfPage": 63,
    "vd": 180,
    "pv": 360,
    "defense": 36,
    "attributes": {
      "AGI": 3,
      "FOR": 3,
      "INT": 0,
      "PRE": 2,
      "VIG": 4
    },
    "movement": "12m",
    "size": "MÉDIO",
    "saves": [
      [
        "Fortitude",
        "4d20+15"
      ],
      [
        "Reflexos",
        "3d20+15"
      ],
      [
        "Vontade",
        "2d20+10"
      ]
    ],
    "senses": [
      "Percepção 2d20+10 | Iniciativa 3d20+15"
    ],
    "presence": "DT 28 6d6 mental NEX 60% é imune",
    "resistances": [
      "Balístico, impacto e perfuração 10, Sangue 20"
    ],
    "weaknesses": [
      "Energia"
    ],
    "actions": [
      {
        "type": "PADRÃO",
        "name": "AGREDIR — MORDIDA",
        "test": "3d20+20",
        "damage": "4d12+20 perfuração"
      },
      {
        "type": "LIVRE",
        "name": "MASTIGAR",
        "test": "3d20+20",
        "effect": "Após acertar a ação correspondente, pode tentar Agarrar um alvo Grande ou menor."
      },
      {
        "type": "MOVIMENTO",
        "name": "SOFRIMENTO DURADOURO",
        "effect": "Efeito temporal de Morte: recupera parte dos PV atuais do alvo, mas reduz seus PV máximos. Quantidades a conferir.",
        "sourcePdfPages": [
          63
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "COMPLETA",
        "name": "GIRO DE CAUDA",
        "effect": "Dano de impacto em seres adjacentes e possível condição caído. Reflexos DT 28 reduz o efeito; dano a conferir.",
        "sourcePdfPages": [
          63
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Janeiro::Carrara": {
    "pdfPage": 38,
    "vd": 60,
    "pv": 70,
    "defense": 18,
    "movement": "9m",
    "size": "MÉDIO",
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 2,
      "PRE": 2,
      "VIG": 1
    },
    "senses": [
      "Percepção 2d20+5 | Iniciativa 2d20+10"
    ],
    "saves": [
      [
        "Fortitude",
        "1d20"
      ],
      [
        "Reflexos",
        "2d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "skills": [
      [
        "Atletismo",
        "1d20+10"
      ],
      [
        "Enganação",
        "2d20+10"
      ]
    ],
    "actions": [
      {
        "type": "Padrão",
        "name": "Soco com Pregos",
        "test": "1d20+10",
        "damage": "1d4+10 impacto",
        "effect": "Ataque corpo a corpo, duas vezes."
      },
      {
        "type": "Padrão",
        "name": "Pregador Pneumático",
        "test": "2d20+10",
        "damage": "3d4+10 perfuração + 1d6 Sangue",
        "effect": "Ataque à distância de alcance curto."
      },
      {
        "type": "Completa",
        "name": "Pregos de Sangue",
        "effect": "Recarrega o pregador utilizando pregos ligados ao seu sangue."
      }
    ],
    "abilities": [
      {
        "name": "Sangue Maldito",
        "effect": "No RPG, munição afetada por seu poder de Sangue recebe dano adicional de Sangue em um uso. Valor a conferir.",
        "sourcePdfPages": [
          38
        ],
        "sourceReferenceStatus": "ocorrencia"
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Dalmo Magno": {
    "pdfPage": 45,
    "vd": 80,
    "pv": 140,
    "defense": 23,
    "movement": "9m",
    "size": "MÉDIO",
    "attributes": {
      "AGI": 1,
      "FOR": 4,
      "INT": 1,
      "PRE": 1,
      "VIG": 3
    },
    "senses": [
      "Percepção 1d20+5 | Iniciativa 1d20+5"
    ],
    "saves": [
      [
        "Fortitude",
        "3d20+10"
      ],
      [
        "Reflexos",
        "1d20+5"
      ],
      [
        "Vontade",
        "1d20+5"
      ]
    ],
    "skills": [
      [
        "Atletismo",
        "4d20+10"
      ],
      [
        "Intimidação",
        "1d20+10"
      ],
      [
        "Pilotagem",
        "1d20+10"
      ]
    ],
    "actions": [
      {
        "type": "Padrão",
        "name": "Agredir — Pancada",
        "test": "4d20+10",
        "damage": "2d6+10 impacto + 1d10 Energia",
        "effect": "Dois ataques corpo a corpo."
      },
      {
        "type": "Reação",
        "name": "Corpo Fechado",
        "effect": "Pode reduzir o dano recebido uma vez por rodada. Valor da redução a conferir.",
        "sourcePdfPages": [
          44,
          46
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "Reação",
        "name": "Pressão Atmosférica",
        "effect": "Contra alvos agarrados, os golpes podem acrescentar dano de Energia e atordoamento no RPG. Valores e condições a conferir.",
        "sourcePdfPages": [
          44,
          46
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "Livre",
        "name": "Golpes de Arena",
        "effect": "Pode fazer um ataque ou manobra adicional após acertar um ataque.",
        "sourcePdfPages": [
          44,
          46
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "Padrão",
        "name": "Intenção Assassina",
        "effect": "Alterna para a forma Colosso."
      }
    ],
    "abilities": [
      {
        "name": "Lutador de Arena",
        "effect": "Bônus de +5 em testes de manobras de RPG, inclusive para resistir a elas. Referência: p. 45 (PDF 44)."
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Kemi": {
    "pdfPage": 57,
    "vd": 80,
    "pv": 90,
    "defense": 23,
    "movement": "9m",
    "size": "MÉDIO",
    "attributes": {
      "AGI": 3,
      "FOR": 1,
      "INT": 3,
      "PRE": 2,
      "VIG": 1
    },
    "senses": [
      "Percepção 2d20+5 | Iniciativa 3d20+10"
    ],
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "3d20+10"
      ],
      [
        "Vontade",
        "2d20+5"
      ]
    ],
    "skills": [
      [
        "Acrobacia",
        "3d20+10"
      ],
      [
        "Atletismo",
        "1d20+5"
      ],
      [
        "Crime",
        "3d20+10"
      ],
      [
        "Furtividade",
        "3d20+10"
      ],
      [
        "Investigação",
        "3d20+10"
      ],
      [
        "Medicina",
        "3d20+5"
      ],
      [
        "Ocultismo",
        "3d20+5"
      ],
      [
        "Sobrevivência",
        "2d20+5"
      ]
    ],
    "actions": [
      {
        "type": "Padrão",
        "name": "Agredir — Facada",
        "test": "3d20+10",
        "damage": "2d4+10 perfuração",
        "effect": "Dois ataques corpo a corpo."
      },
      {
        "type": "Padrão",
        "name": "Fuzil de Precisão",
        "test": "3d20+10",
        "damage": "2d10+20 balístico + 2d4 Morte",
        "effect": "Alcance longo; crítico 17/x3."
      },
      {
        "type": "Reação",
        "name": "Esquiva Tática",
        "effect": "Reação, uma vez por rodada: Defesa +10 contra o ataque recebido. Referência: p. 57 (PDF 56)."
      },
      {
        "type": "Reação",
        "name": "Perito",
        "effect": "Uma vez por rodada, acrescenta 1d8 ao resultado de um teste de perícia treinada. Referência: p. 57 (PDF 56)."
      },
      {
        "type": "Livre",
        "name": "Disparo da Morte",
        "effect": "Pode ampliar a margem de ameaça dos ataques à distância no RPG. Valor a conferir.",
        "sourcePdfPages": [
          56,
          58
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "Padrão",
        "name": "Intenção Assassina",
        "effect": "Alterna para a forma Fantasma."
      }
    ],
    "abilities": [
      {
        "name": "Sniper da Morte",
        "effect": "Efeito especial de RPG contra alvos derrotados. A resolução específica não consta neste resumo.",
        "sourcePdfPages": [
          56,
          57
        ],
        "sourceReferenceStatus": "multiplas"
      }
    ]
  },
  "Arquivos Secretos — Fevereiro::Juan": {
    "pdfPage": 91,
    "vd": 80,
    "pv": 100,
    "defense": 20,
    "movement": "9m",
    "size": "MÉDIO",
    "attributes": {
      "AGI": 2,
      "FOR": 1,
      "INT": 2,
      "PRE": 3,
      "VIG": 2
    },
    "senses": [
      "Percepção 3d20+5 | Iniciativa 3d20+10"
    ],
    "saves": [
      [
        "Fortitude",
        "1d20+5"
      ],
      [
        "Reflexos",
        "2d20+10"
      ],
      [
        "Vontade",
        "3d20+10"
      ]
    ],
    "skills": [
      [
        "Atletismo",
        "2d20+5"
      ],
      [
        "Enganação",
        "3d20+5"
      ],
      [
        "Intimidação",
        "3d20+10"
      ],
      [
        "Ocultismo",
        "2d20+10"
      ]
    ],
    "actions": [
      {
        "type": "Padrão",
        "name": "Agredir — Facada",
        "test": "2d20+10",
        "damage": "2d4+10 perfuração + 2d10 Sangue",
        "effect": "Dois ataques corpo a corpo; crítico 19/x2."
      },
      {
        "type": "Reação",
        "name": "Faca Predadora",
        "effect": "Acertos em ataques podem recuperar PV. O valor recuperado e as condições adicionais não estão especificados neste resumo."
      },
      {
        "type": "Padrão",
        "name": "Armadura de Sangue Diabólica",
        "effect": "Alterna para a forma Juan Diabólico."
      },
      {
        "type": "Padrão",
        "name": "Ritual — Descarnar Discente",
        "effect": "Ritual ofensivo de Sangue. Consulte a referência para o efeito específico.",
        "sourcePdfPages": [
          92
        ],
        "sourceReferenceStatus": "ocorrencia"
      },
      {
        "type": "Padrão",
        "name": "Ritual — Perturbação Discente",
        "effect": "Ritual de Conhecimento que impõe comandos. Consulte a referência para os limites e a resistência.",
        "sourcePdfPages": [
          90,
          91
        ],
        "sourceReferenceStatus": "multiplas"
      },
      {
        "type": "Padrão",
        "name": "Ritual — Vínculo de Sangue",
        "effect": "Parte do dano é transferida entre seres vinculados. Proporção e condições a conferir.",
        "sourcePdfPages": [
          90,
          91
        ],
        "sourceReferenceStatus": "multiplas"
      }
    ],
    "abilities": [
      {
        "name": "Poder de Intenção",
        "effect": "Pode obter sucesso automático se cumprir a vontade de sua entidade. Consulte a referência para as condições de uso.",
        "sourcePdfPages": [
          90,
          91
        ],
        "sourceReferenceStatus": "multiplas"
      }
    ]
  }
};
