# Sun7 Motors — Sistema de Locação de Carros de Luxo

**Aluno(s):** _Seu Nome Sobrenome_ <!-- preencha antes de entregar -->

Aplicação web em **React + TypeScript** para gerenciar uma locadora de carros de luxo (Porsche, Ferrari, McLaren, Lamborghini, Bentley...): frota (marcas, categorias, modelos, veículos e manutenções), clientes e todo o ciclo da locação, com contrato, vistorias de retirada e devolução, pagamentos e nota fiscal. A API REST é simulada com **JSON Server** e a interface usa **Bootstrap 5** com tema próprio.

![Painel](docs/prints/painel.jpg)

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| React 19 + Vite (template `react-ts`) | Interface |
| TypeScript | Tipagem estática, sem `any` |
| React Router | Navegação entre páginas |
| Bootstrap 5 + Bootstrap Icons | Layout, componentes e ícones (responsivo) |
| JSON Server | API REST simulada a partir do `db.json` (porta 3001) |
| Axios | Requisições HTTP (`src/service/api.ts`) |

## Como executar

Pré-requisito: Node.js 20 ou superior.

```bash
npm install        # instala as dependências
npm run server     # sobe a API em http://localhost:3001
npm run dev        # em outro terminal, sobe o front em http://localhost:5173
```

Para restaurar os dados de exemplo originais: `npm run reset-db`.

## Funcionalidades

### Cadastros (RF01–RF06)
- **Marcas**, **Categorias** (com valor da diária), **Modelos** (marca e categoria escolhidas em `select`), **Veículos** (modelo em `select`; placa e chassi únicos), **Manutenções** com histórico por veículo e **Clientes** (CPF validado; CPF e CNH únicos).

### Processo de locação (RF07–RF13)
- **Nova locação**: só lista veículos *disponíveis*, calcula o valor previsto ao vivo (`nº de diárias × diária da categoria`) e já registra a **vistoria de retirada** (km, combustível e observações).
- O **contrato** é gerado automaticamente, com número único e data de emissão.
- **Devolução**: vistoria de devolução, data real e km; recalcula o valor total, finaliza a locação e atualiza o `kmRodado` do veículo.
- **Pagamentos**: vários por locação (caução, saldo...), com data, valor, forma e status. O painel mostra o total pago e o saldo.
- **Nota fiscal**: emitida a partir da locação finalizada, no máximo uma por locação.

### Consultas (RF14–RF16)
- Lista de locações com filtro por **status** (abas) e por **cliente**.
- **Detalhe da locação** com linha do tempo, cliente, veículo, contrato, vistorias, pagamentos e nota fiscal.
- Lista de veículos (frota) com a foto real do carro, sem fundo, e a situação de cada um: **Disponível**, **Locado** ou **Em manutenção**.
- **Detalhes do carro**: **modelo 3D interativo** (girar e dar zoom), ficha técnica, preço da diária, botão "Alugar agora" (já abre a locação com o carro escolhido), histórico de locações e de manutenções.
- **Início**: apresentação conduzida pela rolagem (abertura, showroom 3D, serviços, números ao vivo e galeria da frota), seguida das próximas devoluções e locações recentes.
- **Página de cada carro** (`/veiculos/:id`): apresentação de catálogo com abertura, modelo 3D, ficha técnica em capítulos (motorização, desempenho, tecnologia, design, conforto e segurança), chamada para alugar e o histórico de locações e manutenções.

### Interface
- **Modo claro e escuro**: botão de lua/sol no menu. A escolha fica salva no navegador; na primeira visita segue o tema do sistema operacional.
- **Modelos 3D** (Sketchfab), com fundo transparente: o carro "flutua" sobre a página. Aparecem no destaque do início e na página de cada carro.
- **Fotos reais sem fundo** (`public/carros/*.webp`): usadas na vitrine, nas listas, na locação e na página do carro. São 14 fotos recortadas, com 64 a 143 KB cada uma, guardadas no próprio projeto. Os créditos estão no rodapé do site e neste README.
- **Otimização do 3D**: modelos leves (até cerca de 120 mil polígonos), renderização a 70% da resolução ampliada por CSS, texturas limitadas a 1024 px, carregamento só quando o visualizador chega perto da tela.
- **Animações guiadas pela rolagem**: as seções do início e da página do carro ficam presas na tela enquanto a rolagem conduz a cena.
  - Início: o horizonte dourado se abre e as letras SUN7 se montam; o carro sobe com a rolagem; o painel 360° cresce e as frases acendem uma a uma; a luz contorna o eclipse enquanto os serviços surgem; o conta-giros acelera ao redor dos números; a frota anda para o lado; no final, o carro sobe de um piso de luz.
  - Página do carro: o nome gigante desliza ao fundo e a câmera se aproxima; os números do motor crescem enquanto o carro se afasta; o conta-giros e as barras de desempenho enchem; cada capítulo aproxima a imagem de um detalhe e revela os destaques um a um.
  - Como funciona: `utils/rolagem.ts` calcula o progresso de cada cena (`--p`, de 0 a 1) uma vez por quadro e o grava como variável CSS; o `cenas.css` usa esse valor em `transform` e `opacity`, que a placa de vídeo anima sem recalcular o layout e sem renderizar o React de novo. O progresso é suavizado (persegue a rolagem com um amortecimento de ~120 ms), então os saltos da roda do mouse viram movimento contínuo; cada elemento animado tem a sua própria camada (`will-change`), e o 3D só começa a carregar quando a rolagem para.
  - Responsivo: no celular só as aberturas ficam presas; as outras cenas rolam normalmente e animam ao entrar na tela. A galeria vira uma faixa com rolagem lateral.
- **Fundos animados** (`components/FundoAnimado.tsx`): estrelas que cintilam e estrelas cadentes (abertura e eclipse), focos de luz e poeira dourada (showroom e capítulos), ondas de radar (números e motorização), rastros de farol e lanterna (galeria, abertura do carro e desempenho) e um piso que corre como estrada (encerramento). As telas de gestão têm focos de luz discretos. Só animam `transform` e `opacity` de elementos pequenos e pausam sozinhos fora da tela; no celular, há metade das partículas.
  - Com a opção "reduzir movimento" do sistema, os fundos ficam parados, nada fica preso nem se mexe: cada cena aparece já no estado final.
- Tema de luxo: títulos em Cormorant Garamond, dourado champanhe, marfim (claro) e preto profundo (escuro).

### Regras de negócio
| Regra | Onde |
| --- | --- |
| RN01 — veículo com locação aberta não pode ser locado | `locacaoService.registrar` e filtro de veículos disponíveis |
| RN02 — devolução prevista posterior à retirada | `datasValidas()` em `models/Locacao.ts` |
| RN03 — bloqueio para CNH vencida (no dia do vencimento ela ainda vale) | `cnhVencida()` em `models/Cliente.ts` |
| RN04 — km de devolução ≥ km de retirada | `locacaoService.finalizar` e `DevolucaoForm` |
| RN05 — nota fiscal só para locação finalizada | `locacaoService.emitirNotaFiscal` |
| RN06 — registro com dependentes não pode ser excluído | `verificarExclusao()` em cada serviço + hook `useExclusao` |

> **Gravações em fila:** o JSON Server 1.x vigia o `db.json` e, às vezes, relê o arquivo logo depois de ele mesmo gravar. Uma gravação que chegue nesse instante é perdida. Em um teste com 75 gravações seguidas, 23 se perderam, o que podia deixar uma locação sem contrato ou sem vistoria. Por isso, `service/api.ts` envia POST, PUT e DELETE um de cada vez, com uma pausa curta entre eles.

> **Observações de modelagem** (campos além do MER):
> - `Manutencao.emAndamento` (booleano): enquanto for `true`, o veículo aparece como **Em manutenção** e não pode ser locado (RF16).
> - `Modelo.imagemUrl` (opcional): imagem do carro (foto sem fundo), exibida na frota, na vitrine e na locação.
> - `Modelo.modelo3dId` e `Modelo.modelo3dCredito` (opcionais): id do modelo 3D no Sketchfab (o cadastro aceita o link colado) e o crédito do autor.
> - `Modelo.modelo3dDistancia` (opcional): distância de câmera em que o carro cabe inteiro durante todo o giro do 3D. Foi medida uma vez para cada modelo; o visualizador só a ajusta à proporção da tela.
> - `Modelo.ficha` (opcional, `models/FichaTecnica.ts`): ficha técnica usada na página do carro (potência, torque, 0–100 km/h, velocidade máxima, câmbio, tração e os destaques de cada capítulo). Os valores são aproximados e servem só para demonstração; não foram conferidos em fontes oficiais dos fabricantes.
> - `FichaTecnica.fotos` (opcional): foto real de cada capítulo, com legenda, autor, licença e link da página original (componente `FotoDetalhe`).

## Estrutura de pastas

```
Locadora de Veiculos/
├── db.json              # dados da API (JSON Server)
├── db.seed.json         # cópia dos dados de exemplo (npm run reset-db)
├── docs/prints/         # capturas de tela
└── src/
    ├── components/      # Button, Input, Select, TextArea, Table<T>, Modal, Alert, Navbar, Card, ...
    ├── hooks/           # useExclusao (confirmação + RN06), useTema (modo claro/escuro), useRolagem
    ├── models/          # interfaces, union types, valores iniciais e funções auxiliares
    ├── pages/           # Home, marcas/, categorias/, modelos/, veiculos/, manutencoes/, clientes/, locacoes/
    ├── service/         # api.ts (Axios) + um serviço por entidade
    ├── utils/           # formatação de moeda, datas, placa; rolagem.ts (motor das animações); sketchfab.ts (visualizador 3D)
    ├── cenas.css        # cenas guiadas pela rolagem
    ├── App.tsx          # rotas
    └── main.tsx
```

- As páginas não usam `<button>`, `<input>` ou `<select>` direto: tudo passa pelos componentes de `components/`.
- `Table<T>` é genérico, com colunas tipadas e ações de editar e excluir por linha.
- Nenhuma página faz requisição HTTP direta: todo acesso à API passa por `service/`. Cada serviço expõe `listar`, `buscarPorId`, `criar`, `atualizar` e `excluir`, gerados pela fábrica genérica `criarCrudService<T>()`.

## Telas

| Início — abertura | Início — showroom 360° |
| --- | --- |
| ![Início](docs/prints/painel.jpg) | ![Showroom 360°](docs/prints/home-showroom.jpg) |

| Início — serviços (eclipse) | Início — números ao vivo |
| --- | --- |
| ![Serviços](docs/prints/home-servicos.jpg) | ![Números](docs/prints/home-numeros.jpg) |

| Início — galeria da frota | Página do carro — abertura |
| --- | --- |
| ![Galeria da frota](docs/prints/frota-vitrine.jpg) | ![Página do carro](docs/prints/carro-detalhe-escuro.jpg) |

| Página do carro — desempenho | Página do carro — capítulo Design |
| --- | --- |
| ![Desempenho](docs/prints/carro-desempenho.jpg) | ![Design](docs/prints/carro-capitulo.jpg) |

| Frota — modo escuro | Nova locação — modo escuro |
| --- | --- |
| ![Frota](docs/prints/veiculos.jpg) | ![Nova locação](docs/prints/nova-locacao.jpg) |

| Locações — modo escuro | |
| --- | --- |
| ![Locações](docs/prints/locacoes-escuro.jpg) | |

## Créditos das fotos

Os capítulos da página de cada carro usam 70 fotos reais do [Wikimedia Commons](https://commons.wikimedia.org), 5 por modelo, todas com licença livre (CC0, CC BY ou CC BY-SA). A legenda, o autor (com link para a página original) e a licença aparecem sobre cada foto e ficam em `ficha.fotos`, no `db.json`. As fotos são exibidas com recorte, para caber na moldura.

Algumas mostram outra versão ou outro ano do mesmo modelo; quando essa informação é conhecida, ela aparece na legenda (por exemplo, o S 63 no lugar do S 65). As fotos são carregadas do Wikimedia e precisam de internet; se uma falhar, o site mostra a imagem do carro.

### Fotos dos carros sem fundo

As imagens em `public/carros/` foram feitas a partir de fotos do Wikimedia Commons. Alterações em todas: fundo removido, bordas ajustadas, corte e redimensionamento; as demais estão na tabela. As imagens feitas a partir de fotos CC BY-SA seguem a mesma licença da foto original. A coluna "Na foto" mostra a versão ou o ano quando são diferentes do carro cadastrado. A mesma lista está no site, em `/carros/creditos.html`.

| Carro | Na foto | Foto original | Autor | Licença | Outras alterações |
| --- | --- | --- | --- | --- | --- |
| Porsche 911 Carrera 4S | 911 Carrera S 2023 | [Porsche 911 Carrera S (992, 2023) (54719517951)](https://commons.wikimedia.org/wiki/File:Porsche_911_Carrera_S_%28992,_2023%29_%2854719517951%29.jpg) | Charles from Port Chester, New York | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | placa coberta e sombra do chão removida |
| BMW M4 Competition | — | [BMW M4 Competition Coupē (G82) front](https://commons.wikimedia.org/wiki/File:BMW_M4_Competition_Coup%C4%93_%28G82%29_front.jpg) | Tokumeigakarinoaoshima | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | — |
| Mercedes-Benz S 65 AMG Coupé | S 63 AMG Coupé 2015 | [2015 Mercedes-Benz S63 AMG Coupe Automatic 5.5 Front](https://commons.wikimedia.org/wiki/File:2015_Mercedes-Benz_S63_AMG_Coupe_Automatic_5.5_Front.jpg) | Vauxford | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | etiqueta de preço coberta |
| Range Rover Sport | ano 2023 | [2023 Range Rover Sport 1](https://commons.wikimedia.org/wiki/File:2023_Range_Rover_Sport_1.jpg) | Calreyn88 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | placa coberta |
| Lamborghini Huracán EVO Spyder | ano 2024 | [2024 Lamborghini Huracan EVO Spyder 2](https://commons.wikimedia.org/wiki/File:2024_Lamborghini_Huracan_EVO_Spyder_2.jpg) | Calreyn88 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | — |
| Porsche Cayenne Turbo Coupé | Cayenne S Coupé | [Porsche Cayenne Coupé IAA 2019 JM 0550](https://commons.wikimedia.org/wiki/File:Porsche_Cayenne_Coup%C3%A9_IAA_2019_JM_0550.jpg) | Johannes Maximilian | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | — |
| Audi R8 Coupé | R8 V10 Decennium | [Audi R8 V10 Decennium, GIMS 2019, Le Grand-Saconnex (GIMS1180)](https://commons.wikimedia.org/wiki/File:Audi_R8_V10_Decennium,_GIMS_2019,_Le_Grand-Saconnex_%28GIMS1180%29.jpg) | Matti Blume | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | — |
| Ferrari F8 Tributo | — | [Ferrari F8 at the Pavilion Hotel Kuala Lumpur, Malaysia (DSCF0999)](https://commons.wikimedia.org/wiki/File:Ferrari_F8_at_the_Pavilion_Hotel_Kuala_Lumpur,_Malaysia_%28DSCF0999%29.jpg) | Yu Chu Chin | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | placa coberta |
| McLaren 720S | ano 2018 | [2018 McLaren 720S 3](https://commons.wikimedia.org/wiki/File:2018_McLaren_720S_3.jpg) | Calreyn88 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | placa coberta |
| Aston Martin Vantage | — | [Aston Martin Vantage, Paris Motor Show 2018, IMG 0660](https://commons.wikimedia.org/wiki/File:Aston_Martin_Vantage,_Paris_Motor_Show_2018,_IMG_0660.jpg) | Alexander Migl | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | — |
| Bentley Continental GT Speed | — | [Bentley Continental GT Speed (1)](https://commons.wikimedia.org/wiki/File:Bentley_Continental_GT_Speed_%281%29.jpg) | Mathious Ier | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) | placa coberta e parte do capô retocada |
| Mercedes-Benz AMG G 63 | ano 2018 | [2018 Mercedes-AMG G63 Shmee150](https://commons.wikimedia.org/wiki/File:2018_Mercedes-AMG_G63_Shmee150.jpg) | MrWalkr | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | placa coberta |
| Porsche Taycan Turbo S | Taycan Turbo | [Porsche Taycan IAA 2019 JM 0547](https://commons.wikimedia.org/wiki/File:Porsche_Taycan_IAA_2019_JM_0547.jpg) | Johannes Maximilian | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | sombra do chão removida |
| BMW M5 Competition | — | [BMW M5 Competition (F90) Washington DC Metro Area, USA](https://commons.wikimedia.org/wiki/File:BMW_M5_Competition_%28F90%29_Washington_DC_Metro_Area,_USA.jpg) | OWS Photography | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) | — |

## Créditos dos modelos 3D

Os modelos 3D são do [Sketchfab](https://sketchfab.com), exibidos pelo visualizador oficial.

| Carro | Modelo 3D | Autor | Licença |
| --- | --- | --- | --- |
| Porsche 911 Carrera 4S | [2019 Porsche 911 Carrera 4S (992)](https://sketchfab.com/3d-models/4e324fdfada24355aba3f34cf09a9552) | ddiaz-design | CC BY-NC-SA |
| BMW M4 Competition | [2021 BMW M4 Competition](https://sketchfab.com/3d-models/d3f07b471d9f4a2c9a2acf79d88a3645) | ngon_3d | CC BY-NC |
| Mercedes-Benz S 65 AMG Coupé | [2015 Mercedes-Benz S65 AMG Coupe](https://sketchfab.com/3d-models/a9a2e24df28049ce83e9c35cc1a2b3fa) | ddiaz-design | CC BY-NC-SA |
| Range Rover Sport | [Land Rover Range Rover Sport](https://sketchfab.com/3d-models/948798eadccf4eff8c9f713d00926447) | eugene.korolev | Editorial |
| Lamborghini Huracán EVO Spyder | [Lamborghini Huracan](https://sketchfab.com/3d-models/2650599973b649ddb4460ff6c03e4aa2) | OneSteven | Sketchfab Store |
| Porsche Cayenne Turbo Coupé | [2020 Porsche Cayenne Turbo Coupe](https://sketchfab.com/3d-models/4774f59cbb1146be81cffd795f61a9f6) | ddiaz-design | CC BY-NC-SA |
| Audi R8 Coupé | [2019 Audi R8 Coupé](https://sketchfab.com/3d-models/bf6c88f421af465587ea5e557adb983f) | ddiaz-design | CC BY-NC-SA |
| Ferrari F8 Tributo | [2019 Ferrari F8 Tributo](https://sketchfab.com/3d-models/17f50b26310847b1a1e701edc0598ba4) | outpiston | CC BY-NC-SA |
| McLaren 720S | [2017 McLaren 720S](https://sketchfab.com/3d-models/56dff31093154a788f103fa39be90dc2) | outpiston | CC BY-NC-SA |
| Aston Martin Vantage | [2019 Aston Martin Vantage](https://sketchfab.com/3d-models/9237b1748bdf4d8d9194ada0981b84a8) | ddiaz-design | CC BY-NC-SA |
| Bentley Continental GT Speed | [2021 Bentley Continental GT Speed](https://sketchfab.com/3d-models/6fe37b55f57a49f999dd95d4b915e117) | outpiston | CC BY-NC-SA |
| Mercedes-Benz AMG G 63 | [2025 Mercedes-Benz G-Class AMG G 63](https://sketchfab.com/3d-models/f583b5bfc17346c08573dc4f1edebefe) | ddiaz-design | CC BY-NC-SA |
| Porsche Taycan Turbo S | [2020 Porsche Taycan Turbo S](https://sketchfab.com/3d-models/3657f54c69c242f09fae93104bb20120) | outpiston | CC BY-NC-SA |
| BMW M5 Competition | [2021 BMW M5 Competition](https://sketchfab.com/3d-models/29a4c13761cb40e6a050871bd40a0963) | ddiaz-design | CC BY-NC-SA |

O visualizador 3D precisa de internet; cada modelo leva alguns segundos para baixar. As fotos sem fundo das listas ficam no próprio projeto.
