# Equilíbrio Produtivo (PWA)

Planner pessoal escuro com acento verde. Sem dependências, sem build, funciona offline.

Módulos: Central, Hábitos atômicos (dia, tabela, gráficos), Plano de ação, Lista de leitura, Foco (pomodoro), Lista de cursos, Planejamento diário, Quadro dos sonhos, Ikigai, Gráfico de produtividade e Config (backup/instalação).

## Rodar local
    python -m http.server 8080      # ou: npx serve .
    # abrir http://localhost:8080

## Publicar pelo GitHub (Pages)
    git init && git add . && git commit -m "Equilíbrio Produtivo"
    git branch -M main && git remote add origin <URL_DO_REPO> && git push -u origin main
    # Repo > Settings > Pages > Source: Deploy from branch > main / (root)

Todos os caminhos são relativos, então funciona em https://usuario.github.io/repo/.
Dados ficam no localStorage do aparelho: use Config > Exportar para backup.
Ao alterar arquivos, mude `VER` em sw.js para forçar atualização do cache offline.

## v2.1 — React + animações
- `js/vendor/`: React 18, ReactDOM e htm, copiados para o projeto (sem build, funcionam offline).
- `js/ui.js`: componentes React (CountUp, Rings, Line, Check) e a paleta de comandos (Ctrl/⌘+K ou `/`).
- `js/fx.js`: partículas no fundo, holofote nos cards, tilt 3D e confete (JS puro + canvas).
- `js/v-home.js`: a Central agora é um componente React. Os outros módulos continuam em template strings.
