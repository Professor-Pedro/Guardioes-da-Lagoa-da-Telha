document.addEventListener('DOMContentLoaded', () => {
  const board = document.getElementById("board");
  const rollDiceBtn = document.getElementById("rollDice");
  const diceResult = document.getElementById("diceResult");
  const turnText = document.getElementById("turn");
  const questionBox = document.getElementById("questionBox");
  const questionText = document.getElementById("questionText");
  const answersDiv = document.getElementById("answers");
  const feedback = document.getElementById("feedback");
  const errorBox = document.getElementById("errorBox");

  const totalCells = 50;
  let cells = [];
  for (let i = 1; i <= totalCells; i++) {
    const cell = document.createElement("div");
    cell.classList.add("cell");
    const number = document.createElement("span");
    number.className = "number";
    number.textContent = i;
    cell.appendChild(number);
    board.appendChild(cell);
    cells.push(cell);
  }

  let positions = [0, 0];
  let currentPlayer = 0;

  const originalQuestions = [
    { text: "Qual povo indígena foi um dos primeiros habitantes da região da Lagoa da Telha?", options:["Tupinambás","Quixelôs","Guaranis","Potiguaras"], correct:1, explanation:"Os Quixelôs foram um dos primeiros povos indígenas da região de Iguatu e da Lagoa da Telha."},
    { text: "Qual material era retirado da Lagoa da Telha para fabricação de telhas?", options:["Areia","Pedra","Barro","Cal"], correct:2, explanation:"O barro da Lagoa da Telha era usado artesanalmente para fabricar telhas e tijolos."},
    { text: "Em que década ocorreu o aterramento da Lagoa da Telha?", options:["1950","1960","1970","1980"], correct:2, explanation:"O aterramento aconteceu na década de 1970, alterando drasticamente a paisagem natural."},
    { text: "O aterro da Lagoa da Telha gerou grande polêmica entre:", options:["Moradores e turistas","Prefeitura e população","Igreja e comerciantes","Estudantes e professores"], correct:1, explanation:"A população questionou a prefeitura, pois o aterro comprometeu a história e a ecologia local."},
    { text: "Qual consequência direta do aterro e urbanização desordenada?", options:["Mais biodiversidade","Enchentes frequentes","Água potável abundante","Menos poluição"], correct:1, explanation:"O solo impermeabilizado provocou enchentes frequentes em Iguatu."},
    { text: "O nome 'Iguatu' vem do tupi e significa:", options:["Água limpa","Rio bom ou água boa","Terra fértil","Grande lago"], correct:1, explanation:"Em tupi, Iguatu significa 'rio bom' ou 'água boa'."},
    { text: "O assoreamento da lagoa contribuiu para:", options:["Aumento da fauna","Diminuição da qualidade da água","Expansão agrícola","Mais turismo"], correct:1, explanation:"Com o assoreamento, a água perdeu qualidade, prejudicando a biodiversidade."},
    { text: "Qual animal era comum na Lagoa da Telha antes do aterro?", options:["Onça","Peixes e cágados","Botos","Pinguins"], correct:1, explanation:"Antes do aterro, havia abundância de peixes e cágados na lagoa."},
    { text: "Um dos impactos atuais causados pela urbanização na área da Lagoa da Telha é:", options:["Redução de enchentes","Água potável gratuita","Inundações urbanas","Recuperação da lagoa"], correct:2, explanation:"O aterro e a urbanização desordenada resultaram em enchentes frequentes."},
    { text: "A Lagoa da Telha teve papel central na formação de qual cidade?", options:["Icó","Fortaleza","Iguatu","Juazeiro do Norte"], correct:2, explanation:"A Lagoa da Telha foi fundamental para o surgimento e desenvolvimento de Iguatu."}
  ];

  function shuffleArray(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  let questions = shuffleArray(originalQuestions.slice());

  function showError(msg, err) {
    console.error(msg, err || '');
    errorBox.textContent = msg + (err ? (' — ' + (err.message || err)) : '');
    errorBox.classList.remove('hidden');
  }
  function clearError() {
    errorBox.classList.add('hidden');
    errorBox.textContent = '';
  }

  function updateBoard() {
    cells.forEach((cell, idx) => {
      cell.innerHTML = '';
      const number = document.createElement('span');
      number.className = 'number';
      number.textContent = idx + 1;
      cell.appendChild(number);
    });
    positions.forEach((pos, i) => {
      if (pos > 0 && pos <= totalCells) {
        const player = document.createElement('div');
        player.classList.add(`player${i + 1}`);
        cells[pos - 1].appendChild(player);
      }
    });
  }

  function rollDice() {
    try {
      clearError();
      const dice = Math.floor(Math.random() * 6) + 1;
      diceResult.textContent = `🎲 Você tirou: ${dice}`;
      movePlayer(dice);
    } catch (err) {
      showError('Erro ao rolar o dado', err);
    }
  }

  function movePlayer(dice) {
    try {
      positions[currentPlayer] += dice;
      if (positions[currentPlayer] >= totalCells) {
        setTimeout(() => alert(`🏆 Jogador ${currentPlayer + 1} venceu!`), 50);
        resetGame();
        return;
      }
      updateBoard();
      showQuestion();
    } catch (err) {
      showError('Erro ao mover jogador', err);
    }
  }

  function showQuestion() {
    try {
      if (!questions || questions.length === 0) {
        feedback.textContent = "✅ Todas as perguntas já foram respondidas nesta partida.";
        questionBox.classList.add('hidden');
        changeTurn();
        return;
      }
      const index = Math.floor(Math.random() * questions.length);
      const q = questions.splice(index, 1)[0];
      questionBox.classList.remove('hidden');
      questionText.textContent = q.text;
      answersDiv.innerHTML = '';
      feedback.textContent = '';

      q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = opt;
        btn.addEventListener('click', () => checkAnswer(i === q.correct, q.explanation));
        answersDiv.appendChild(btn);
      });
    } catch (err) {
      showError('Erro ao mostrar pergunta', err);
    }
  }

  function checkAnswer(correct, explanation) {
    try {
      if (correct) {
        feedback.textContent = "✅ Resposta correta! Avance mais uma casa. " + (explanation || '');
        positions[currentPlayer]++;
        if (positions[currentPlayer] >= totalCells) {
          setTimeout(() => alert(`🏆 Jogador ${currentPlayer + 1} venceu!`), 50);
          resetGame();
          return;
        }
      } else {
        feedback.textContent = "❌ Resposta errada! " + (explanation || '');
      }
      updateBoard();
      changeTurn();
    } catch (err) {
      showError('Erro ao checar resposta', err);
    }
  }

  function changeTurn() {
    try {
      currentPlayer = currentPlayer === 0 ? 1 : 0;
      turnText.textContent = `Vez do Jogador ${currentPlayer + 1}`;
    } catch (err) {
      showError('Erro ao mudar de jogador', err);
    }
  }

  function resetGame() {
    positions = [0, 0];
    currentPlayer = 0;
    questions = shuffleArray(originalQuestions.slice());
    updateBoard();
    questionBox.classList.add('hidden');
    turnText.textContent = "Vez do Jogador 1";
    feedback.textContent = '';
    diceResult.textContent = '';
  }

  rollDiceBtn.addEventListener('click', rollDice);

  // Mostra o tabuleiro ao carregar
  updateBoard();
});