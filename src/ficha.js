// A ficha é o protótipo do padrão Prototype.
// Pus a cópia dentro da própria ficha (método clonar) porque o structuredClone sozinho
// devolve um objeto simples e perde os métodos da classe, como o professor avisou no fórum.
class Ficha {
  constructor(dados) {
    Object.assign(this, structuredClone(dados));
  }

  // Cópia profunda: copio os dados (passos, opções, fim) e crio uma Ficha nova,
  // para a cópia continuar a ter os métodos da classe.
  clonar() {
    return new Ficha(this);
  }

  // Depois de clonar, cada aluno recebe o contacto da TIC que o professor escolheu.
  inicializar(contactoTIC) {
    this.fim.pedirAjuda = this.fim.pedirAjuda.replaceAll('{contacto_tic}', contactoTIC || 'equipa de TIC');
    this.criadaEm = new Date().toISOString();
    return this;
  }

  // Diz se a opção escolhida está certa e para onde o aluno vai a seguir.
  avaliarResposta(n, opcaoID) {
    const opcao = this.passos.find(p => p.n === n)?.opcoes.find(o => o.id === opcaoID);
    if (!opcao) throw new Error('Opção inválida');
    return { correta: opcao.correta, seguinte: opcao.seguinte || null, fim: opcao.fim || null };
  }
}

module.exports = { Ficha };
