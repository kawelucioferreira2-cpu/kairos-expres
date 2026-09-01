/**
 * Kairós Gestão - Camada de Banco de Dados Local (LocalStorage)
 * Gerencia Motoboys, Estoque, Vendas, Pagamentos, Autenticação e Nuvem
 */

const DB_KEY_PREFIX = 'kairos_gest_';

const initialSettings = {
    nomeEmpresa: 'Kairós Moto Peças & Acessórios',
    slogan: 'As melhores peças e condições para quem roda todo dia!',
    cnpj: '12.345.678/0001-90',
    telefone: '(11) 98765-4321',
    whatsapp: '5511987654321',
    chavePix: 'kairos.motopeças@pix.com.br',
    tipoPix: 'E-mail',
    endereco: 'Av. dos Motociclistas, 1000 - Centro',
    cidade: 'São Paulo - SP',
    limitePadraoMotoboy: 350.00
};

const initialProducts = [
    {
        id: 'prod_10w30',
        codigo: 'OLEO-10W30',
        nome: 'Óleo Motor 10w 30 4T (1L)',
        categoria: 'Óleos & Lubrificantes',
        precoCusto: 38.58,
        precoVenda: 49.00,
        precoMotoboy: 45.00,
        estoque: 20,
        estoqueMinimo: 5,
        unidade: 'UN'
    },
    {
        id: 'prod_20w50',
        codigo: 'OLEO-20W50',
        nome: 'Óleo Motor 20w 50 4T (1L)',
        categoria: 'Óleos & Lubrificantes',
        precoCusto: 31.61,
        precoVenda: 39.00,
        precoMotoboy: 36.00,
        estoque: 20,
        estoqueMinimo: 5,
        unidade: 'UN'
    },
    {
        id: 'prod_refil',
        codigo: 'OLEO-REFIL',
        nome: 'Óleo Refil',
        categoria: 'Óleos & Lubrificantes',
        precoCusto: 53.55,
        precoVenda: 129.90,
        precoMotoboy: 119.90,
        estoque: 20,
        estoqueMinimo: 5,
        unidade: 'UN'
    },
    {
        id: 'prod_refil_c',
        codigo: 'OLEO-REFIL-C',
        nome: 'Óleo Refil /c (Completo)',
        categoria: 'Óleos & Lubrificantes',
        precoCusto: 96.96,
        precoVenda: 229.90,
        precoMotoboy: 209.90,
        estoque: 20,
        estoqueMinimo: 5,
        unidade: 'UN'
    }
];

const initialMotoboys = [
    {
        "id": "moto_1",
        "nome": "Daniel Godoy de Oliveira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "42231052000119",
        "email": "daniel8887850@gmail.com",
        "endereco": "Rua Rafael de Queiroz, nº 8, Colombo/PR, CEP 83409-100",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.287Z",
        "ativo": true,
        "observacao": "Endereço: Rua Rafael de Queiroz, nº 8, Colombo/PR, CEP 83409-100"
    },
    {
        "id": "moto_2",
        "nome": "Alessandra Moro Santos",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "35592004000190",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Fernando de Noronha, nº 1181, Curitiba/PR, CEP 82640-350",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Fernando de Noronha, nº 1181, Curitiba/PR, CEP 82640-350"
    },
    {
        "id": "moto_3",
        "nome": "Herick Brayan de Godoi",
        "apelido": "",
        "whatsapp": "41987905372",
        "placa": "",
        "modeloMoto": "",
        "cpf": "51707497000113",
        "email": "herickbrayan11@hotmail.com",
        "endereco": "Rua Natal Bim, nº 51, Curitiba/PR, CEP 81925170",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Natal Bim, nº 51, Curitiba/PR, CEP 81925170"
    },
    {
        "id": "moto_4",
        "nome": "Maikon Wagner de Morais dos Santos",
        "apelido": "",
        "whatsapp": "41996996072",
        "placa": "",
        "modeloMoto": "",
        "cpf": "54965111000161",
        "email": "somokovitzlislaine2@gmail.com",
        "endereco": "Rua Sebastiao Alves Ferreira, nº 154, Curitiba/PR, CEP 82840160",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Sebastiao Alves Ferreira, nº 154, Curitiba/PR, CEP 82840160"
    },
    {
        "id": "moto_5",
        "nome": "Pablo Matias Gil",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "1265718997",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Alferes poli, nº 271, Curitiba/PR, CEP 80230-090",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Alferes poli, nº 271, Curitiba/PR, CEP 80230-090"
    },
    {
        "id": "moto_6",
        "nome": "INTERLOG LOGISTICA DISTRIBUICAO E SERVICOS LTDA ME",
        "apelido": "",
        "whatsapp": "4499111660",
        "placa": "",
        "modeloMoto": "",
        "cpf": "08957212000173",
        "email": "pavanelli.priscila@interlogdistribuicao.com.br",
        "endereco": "RUA MAJOR LAJE, nº 370, Belo Horizonte/MG, CEP 31310-200",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: RUA MAJOR LAJE, nº 370, Belo Horizonte/MG, CEP 31310-200"
    },
    {
        "id": "moto_7",
        "nome": "Emerson Zazula Sousa",
        "apelido": "",
        "whatsapp": "41988227381",
        "placa": "",
        "modeloMoto": "",
        "cpf": "59096681000186",
        "email": "emerson.sousa.oz18@gmail.com",
        "endereco": "Rua Alecrim, nº 73, Pinhais/PR, CEP 83328250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Alecrim, nº 73, Pinhais/PR, CEP 83328250"
    },
    {
        "id": "moto_8",
        "nome": "Gabriel De Lima Matias",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09562615901",
        "email": "ebenezer@hotmaiol",
        "endereco": "Rua Manoel Silvério dos Santos, nº 117, Campo Magro/PR, CEP 82400-200",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Manoel Silvério dos Santos, nº 117, Campo Magro/PR, CEP 82400-200"
    },
    {
        "id": "moto_9",
        "nome": "Jackson Carlos Nascimento da Silva",
        "apelido": "",
        "whatsapp": "92996276524",
        "placa": "",
        "modeloMoto": "",
        "cpf": "59743214000109",
        "email": "jacksoncarlos502@gmail.com",
        "endereco": "Rua Joao Fain, nº 121, Curitiba/PR, CEP 81730250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Joao Fain, nº 121, Curitiba/PR, CEP 81730250"
    },
    {
        "id": "moto_10",
        "nome": "Rodrigo dos santos silveira",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "5697309600012",
        "email": "emerson.ebenezer@hotmail.com",
        "endereco": "Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010"
    },
    {
        "id": "moto_11",
        "nome": "Vitor Matheus de Aquino Pombo",
        "apelido": "",
        "whatsapp": "41998655133",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63185132000155",
        "email": "vitorpombo@yahoo.com",
        "endereco": "Rua Debora Eloisa Pereira, nº 83, Curitiba/PR, CEP 82930434",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Debora Eloisa Pereira, nº 83, Curitiba/PR, CEP 82930434"
    },
    {
        "id": "moto_12",
        "nome": "Tarcisio",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "06430734935",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340"
    },
    {
        "id": "moto_13",
        "nome": "Hugo Fernando Araújo",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "13126100937",
        "email": "hugoaraujo160s@gmail.com",
        "endereco": "Rua João Luczyszyn, nº 190, Araucária/PR, CEP 83706-020",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Rua João Luczyszyn, nº 190, Araucária/PR, CEP 83706-020"
    },
    {
        "id": "moto_14",
        "nome": "Gabriel Hartmann",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11256181919",
        "email": "ebeneser@hotmail",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 85478-895",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.308Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 85478-895"
    },
    {
        "id": "moto_15",
        "nome": "Diego Silva Souza",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "55419924002",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-269",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.309Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-269"
    },
    {
        "id": "moto_16",
        "nome": "Alexandre Silveira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11571464905",
        "email": "ebenezer@hotmail.com",
        "endereco": "Rua Eugenio Parolin, nº 49, Curitiba/PR, CEP 22502-959",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugenio Parolin, nº 49, Curitiba/PR, CEP 22502-959"
    },
    {
        "id": "moto_17",
        "nome": "Copel",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "76483817000120",
        "email": "ebencer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_18",
        "nome": "Eniltec SERVICOS Ltda.",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "03320592000117",
        "email": "eniltec@enitec.com.br",
        "endereco": "Avenida Sete de Setembro, nº 4866, Curitiba/PR, CEP 80240-000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Avenida Sete de Setembro, nº 4866, Curitiba/PR, CEP 80240-000"
    },
    {
        "id": "moto_19",
        "nome": "Vivo",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "02558157000162",
        "email": "ebennezer@Hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_20",
        "nome": "Lucas Henrique Dias",
        "apelido": "",
        "whatsapp": "41996369826",
        "placa": "",
        "modeloMoto": "",
        "cpf": "55494036000160",
        "email": "motoboydias@gmail.com",
        "endereco": "Rua Domingos Mocelin, nº 1, Colombo/PR, CEP 83412300",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Domingos Mocelin, nº 1, Colombo/PR, CEP 83412300"
    },
    {
        "id": "moto_21",
        "nome": "Vinicius Heniquel Haninec",
        "apelido": "",
        "whatsapp": "41997452414",
        "placa": "",
        "modeloMoto": "",
        "cpf": "42615014000160",
        "email": "Viniws080@gmail.com",
        "endereco": "Rua Maria Sobania, nº 72, PR, CEP 83708290",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Maria Sobania, nº 72, PR, CEP 83708290"
    },
    {
        "id": "moto_22",
        "nome": "Mobi Logistica LTDA",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "08800099000199",
        "email": "ebenezerexpressltda@hotmail.com",
        "endereco": "Av Dr Mauro Lindemberg Monteiro, nº 628, Osasco/SP, CEP 06278-010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Dr Mauro Lindemberg Monteiro, nº 628, Osasco/SP, CEP 06278-010"
    },
    {
        "id": "moto_23",
        "nome": "Jose Carlos de Matos",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "36576125000101",
        "email": "emerson.ebenezer@hotmail.com",
        "endereco": "Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010"
    },
    {
        "id": "moto_24",
        "nome": "Erick Kleber Amaral Monteiro",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "9479452960",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Arapoti, nº 287, Curitiba/PR, CEP 81900240",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Arapoti, nº 287, Curitiba/PR, CEP 81900240"
    },
    {
        "id": "moto_25",
        "nome": "Samuel Brandt Tortora Junior",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "8193809971",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Santa Efigênia, nº 331, Curitiba/PR, CEP 83070-200",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Santa Efigênia, nº 331, Curitiba/PR, CEP 83070-200"
    },
    {
        "id": "moto_26",
        "nome": "Tassiane Pedroso",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "0460555976",
        "email": "tassi@ebenezer",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_27",
        "nome": "Sidnei Rodrigues",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "04591845982",
        "email": "sidneirodeigues85@yahoo.com",
        "endereco": "Rua Fátima Bark, nº 620 Ap2, Curitiba/PR, CEP 81130-270",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Fátima Bark, nº 620 Ap2, Curitiba/PR, CEP 81130-270"
    },
    {
        "id": "moto_28",
        "nome": "João Gabriel Caetano Monteiro Dias",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "28774643000101",
        "email": "emerson.ebenezer@hotmail.com",
        "endereco": "Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010"
    },
    {
        "id": "moto_29",
        "nome": "Receita Federal",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "00394460005887",
        "email": "ebenezerexpressltda@hotmail.com",
        "endereco": "Av Parana, nº 2270, Fazenda Rio Grande/PR, CEP 83820-000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Parana, nº 2270, Fazenda Rio Grande/PR, CEP 83820-000"
    },
    {
        "id": "moto_30",
        "nome": "Mateus Mariano da Silva",
        "apelido": "",
        "whatsapp": "41997051572",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63311579000123",
        "email": "mariano150897@hotmail.com",
        "endereco": "Rua Alberto Maschio, nº 53, Colombo/PR, CEP 83411100",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Alberto Maschio, nº 53, Colombo/PR, CEP 83411100"
    },
    {
        "id": "moto_31",
        "nome": "Rogerio Eloir iacusch",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "02606971922",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 86256-256",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 86256-256"
    },
    {
        "id": "moto_32",
        "nome": "Felipe Henrique Bueno Mizael",
        "apelido": "",
        "whatsapp": "41991641503",
        "placa": "",
        "modeloMoto": "",
        "cpf": "59157389000126",
        "email": "felipe.henrique.bueno.mizael@gmail.com",
        "endereco": "Rua Professor Antenor da Silva Pupo, nº 180, Curitiba/PR, CEP 81480352",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Professor Antenor da Silva Pupo, nº 180, Curitiba/PR, CEP 81480352"
    },
    {
        "id": "moto_33",
        "nome": "Victor Messias Martins Perri Celli Junior",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "36501126000197",
        "email": "emerson.ebenezer@hotmail.com",
        "endereco": "Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010"
    },
    {
        "id": "moto_34",
        "nome": "Claro",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "40432544000147",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 40432-544",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 40432-544"
    },
    {
        "id": "moto_35",
        "nome": "Jailson de arruda carvalho",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "04577226900124",
        "email": "js9427392@gmail.com",
        "endereco": "Rua das Andorinhas, nº 12b, Piraquara/PR, CEP 83310-290",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua das Andorinhas, nº 12b, Piraquara/PR, CEP 83310-290"
    },
    {
        "id": "moto_36",
        "nome": "Edenilton da Silva Rodrigues",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09012536936",
        "email": "ebenerzer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 86218-459",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 86218-459"
    },
    {
        "id": "moto_37",
        "nome": "Juber Dilmer Ortiz Delgado",
        "apelido": "",
        "whatsapp": "41992387313",
        "placa": "",
        "modeloMoto": "",
        "cpf": "54976473000158",
        "email": "nataroque1505@gmail.com",
        "endereco": "Rua Joao Baptista Gabardo, nº 358, Curitiba/PR, CEP 81900310",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Joao Baptista Gabardo, nº 358, Curitiba/PR, CEP 81900310"
    },
    {
        "id": "moto_38",
        "nome": "Leonardo christian Francisco",
        "apelido": "",
        "whatsapp": "41995885150",
        "placa": "",
        "modeloMoto": "",
        "cpf": "10122325907",
        "email": "Leonardochristian1994@gmail.com",
        "endereco": "Rua Aristeu de Castro Fernandes, nº 917, Pinhais/PR, CEP 83331-160",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Aristeu de Castro Fernandes, nº 917, Pinhais/PR, CEP 83331-160"
    },
    {
        "id": "moto_39",
        "nome": "Andrew Silva de Souza",
        "apelido": "",
        "whatsapp": "41987046658",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63588739000186",
        "email": "andrew22silva@gmail.com",
        "endereco": "Avenida Parana, nº 4708, Fazenda Rio Grande/PR, CEP 83830273",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Avenida Parana, nº 4708, Fazenda Rio Grande/PR, CEP 83830273"
    },
    {
        "id": "moto_40",
        "nome": "Alessandro Gonçalves da Silva",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "05410628918",
        "email": "alessandro.ct.ba@hotmail.com",
        "endereco": "Manoel Martins de Abreu, nº 364, Curitiba/PR, CEP 80215-430",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Manoel Martins de Abreu, nº 364, Curitiba/PR, CEP 80215-430"
    },
    {
        "id": "moto_41",
        "nome": "Eduardo Augusto ramos",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09850267909",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Silvio dallagrana-Ferraria, nº 595, Campo Largo/PR, CEP 83609390",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Silvio dallagrana-Ferraria, nº 595, Campo Largo/PR, CEP 83609390"
    },
    {
        "id": "moto_42",
        "nome": "Ogea Serviços LTDA",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "31287199002158",
        "email": "contasapagar@ogea.com.br",
        "endereco": "Av Arauna, nº 854, Barueri/São Paulo, CEP 6460010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Arauna, nº 854, Barueri/São Paulo, CEP 6460010"
    },
    {
        "id": "moto_43",
        "nome": "Michale Thiago Coelho",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "41996940364",
        "email": "ebenezer@hotmai.com",
        "endereco": "Eugenio `Parolin, nº 49, Curitiba/PR, CEP 85894-959",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio `Parolin, nº 49, Curitiba/PR, CEP 85894-959"
    },
    {
        "id": "moto_44",
        "nome": "Wendell Rafael",
        "apelido": "",
        "whatsapp": "41992899165",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63272018000162",
        "email": "wendelg9gamer@gmail.com",
        "endereco": "Avenida da República, nº 5390, Curitiba/PR, CEP 80630-060",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Avenida da República, nº 5390, Curitiba/PR, CEP 80630-060"
    },
    {
        "id": "moto_45",
        "nome": "Ederson Pereira steff",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "41999848781",
        "email": "ebenezer@hotmail.cpom",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 81891-989",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 81891-989"
    },
    {
        "id": "moto_46",
        "nome": "João Marcos Silva Soppa",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11567709982",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-896",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-896"
    },
    {
        "id": "moto_47",
        "nome": "VERISURE BRASIL MONITORAMENTO DE ALARMES S.A",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11660106000138",
        "email": "notafiscal@verisure.com.br",
        "endereco": "São Paulo, nº 48, São Paulo/SP, CEP 59959-595",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: São Paulo, nº 48, São Paulo/SP, CEP 59959-595"
    },
    {
        "id": "moto_48",
        "nome": "Leonardo Carvalho Silva",
        "apelido": "",
        "whatsapp": "41991790949",
        "placa": "",
        "modeloMoto": "",
        "cpf": "56955573000123",
        "email": "leonardocarvalhosilva89@gmail.com",
        "endereco": "Rua João Fain, nº 121, Curitiba/PR, CEP 81730250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua João Fain, nº 121, Curitiba/PR, CEP 81730250"
    },
    {
        "id": "moto_49",
        "nome": "John Marcondes de Oliveira dos Santos",
        "apelido": "",
        "whatsapp": "41998615112",
        "placa": "",
        "modeloMoto": "",
        "cpf": "58675212000159",
        "email": "john120ibmw@gmail.com",
        "endereco": "Rua Rutildo Pulido, nº 680, Curitiba/PR, CEP 82980620",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Rutildo Pulido, nº 680, Curitiba/PR, CEP 82980620"
    },
    {
        "id": "moto_50",
        "nome": "Roberth Machado Ferreira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63395814000192",
        "email": "ebencer@hotmail.com",
        "endereco": "Professor Antenor da Silva, nº 181, Curitiba/PR, CEP 81480-352",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Professor Antenor da Silva, nº 181, Curitiba/PR, CEP 81480-352"
    },
    {
        "id": "moto_51",
        "nome": "Eduardo Augusto ramos",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "9850267909",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Silvio dallagrana-Ferraria, nº 595, Campo Largo/PR, CEP 83609390",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Silvio dallagrana-Ferraria, nº 595, Campo Largo/PR, CEP 83609390"
    },
    {
        "id": "moto_52",
        "nome": "Joanides Ribeiro DINIZ",
        "apelido": "",
        "whatsapp": "41998284448",
        "placa": "",
        "modeloMoto": "",
        "cpf": "26294182000144",
        "email": "joanidesdiniz@bol.com.br",
        "endereco": "Rua Sebastiao Cordeiro Neneve, nº 345, PR, CEP 83055040",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Sebastiao Cordeiro Neneve, nº 345, PR, CEP 83055040"
    },
    {
        "id": "moto_53",
        "nome": "Erick Kleber Amaral Monteiro",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09479452960",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Arapoti, nº 287, Curitiba/PR, CEP 81900240",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Rua Arapoti, nº 287, Curitiba/PR, CEP 81900240"
    },
    {
        "id": "moto_54",
        "nome": "Sanepar",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "76484013000145",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_55",
        "nome": "Nicolas Faust",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "10235547980",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 86895-969",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 86895-969"
    },
    {
        "id": "moto_56",
        "nome": "Jefferson Faot Calixto",
        "apelido": "",
        "whatsapp": "41997189526",
        "placa": "",
        "modeloMoto": "",
        "cpf": "62831555000132",
        "email": "jeffersonnfc93@gmail.com",
        "endereco": "Av Estados Unidos, nº 2238, Fazenda Rio Grande/PR, CEP 83826196",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.310Z",
        "ativo": true,
        "observacao": "Endereço: Av Estados Unidos, nº 2238, Fazenda Rio Grande/PR, CEP 83826196"
    },
    {
        "id": "moto_58",
        "nome": "Kassiel Fernandes",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "07273832995",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_59",
        "nome": "Camila Lais de Moura",
        "apelido": "",
        "whatsapp": "41999488838",
        "placa": "",
        "modeloMoto": "",
        "cpf": "58172035000198",
        "email": "camilalais.moura@gmail.com",
        "endereco": "Rua Pastor Carlos Frank, nº 2377, Curitiba/PR, CEP 81750420",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Pastor Carlos Frank, nº 2377, Curitiba/PR, CEP 81750420"
    },
    {
        "id": "moto_60",
        "nome": "Leandro Rodrigues Franco",
        "apelido": "",
        "whatsapp": "41984662503",
        "placa": "",
        "modeloMoto": "",
        "cpf": "39826356000114",
        "email": "valneriloureco1967@gmail.com",
        "endereco": "Rua Rio Timbu, nº 788, Fazenda Rio Grande/PR, CEP 83833507",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Rio Timbu, nº 788, Fazenda Rio Grande/PR, CEP 83833507"
    },
    {
        "id": "moto_61",
        "nome": "GABRIEL SILVA DE MELLO",
        "apelido": "",
        "whatsapp": "41996530805",
        "placa": "",
        "modeloMoto": "",
        "cpf": "65852334000139",
        "email": "gabrielsilvamello@gmail.com",
        "endereco": "Rua Doutor Danilo Gomes, nº 716, Curitiba/PR, CEP 81670-250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Doutor Danilo Gomes, nº 716, Curitiba/PR, CEP 81670-250"
    },
    {
        "id": "moto_62",
        "nome": "Fabiane Paiano",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "10866395962",
        "email": "ebenezer@hotmail.com",
        "endereco": "Rua Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_63",
        "nome": "Wenderson Pereira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "13097992960",
        "email": "Ebenezer@hotmail",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 89959-654",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 89959-654"
    },
    {
        "id": "moto_64",
        "nome": "Alisson Cezar Zabloski Camargo",
        "apelido": "",
        "whatsapp": "41997632567",
        "placa": "",
        "modeloMoto": "",
        "cpf": "53482369000144",
        "email": "alisson.zabloski@hotmail.com",
        "endereco": "Rua Schirlei Solange Mantovani, nº 1065, Curitiba/PR, CEP 81305000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Schirlei Solange Mantovani, nº 1065, Curitiba/PR, CEP 81305000"
    },
    {
        "id": "moto_65",
        "nome": "Gabriel de Morais Gomes",
        "apelido": "",
        "whatsapp": "41997115913",
        "placa": "",
        "modeloMoto": "",
        "cpf": "63824349000168",
        "email": "cristhinea99@gmail.com",
        "endereco": "Rua Nossa Senhora do Carmo, nº 1668, Fazenda Rio Grande/PR, CEP 83829291",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Nossa Senhora do Carmo, nº 1668, Fazenda Rio Grande/PR, CEP 83829291"
    },
    {
        "id": "moto_67",
        "nome": "Adilson dos Santos Blum",
        "apelido": "",
        "whatsapp": "41984203318",
        "placa": "",
        "modeloMoto": "",
        "cpf": "54885666000101",
        "email": "adilsonblum2011@gmail.com",
        "endereco": "Rua Olegario Garcia, nº 427, PR, CEP 83091220",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Olegario Garcia, nº 427, PR, CEP 83091220"
    },
    {
        "id": "moto_68",
        "nome": "Ivan Bueno",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "05134452938",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 83820-000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 83820-000"
    },
    {
        "id": "moto_69",
        "nome": "Flavio Santiago ferreira",
        "apelido": "",
        "whatsapp": "41959595959",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09872653933",
        "email": "flaviosantiago394@gmail.com",
        "endereco": "Rua Ampére, nº 799, Colombo/PR, CEP 83410-020",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Ampére, nº 799, Colombo/PR, CEP 83410-020"
    },
    {
        "id": "moto_70",
        "nome": "Elisson Jose de Conto",
        "apelido": "",
        "whatsapp": "41984388098",
        "placa": "",
        "modeloMoto": "",
        "cpf": "61968760000181",
        "email": "elissondeconto11@gmail.com",
        "endereco": "Rua Vereador Angelo Burbello, nº 2675, Curitiba/PR, CEP 81940320",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Vereador Angelo Burbello, nº 2675, Curitiba/PR, CEP 81940320"
    },
    {
        "id": "moto_71",
        "nome": "MARCO ANTONIO ELEODORIO MARTINS",
        "apelido": "",
        "whatsapp": "41998387313",
        "placa": "",
        "modeloMoto": "",
        "cpf": "31745952000168",
        "email": "antoniomarcoeleodorio@gmail.com",
        "endereco": "Não informado ou ausente, nº 68 CASA, Rio Branco do Sul/PR, CEP 83540000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Não informado ou ausente, nº 68 CASA, Rio Branco do Sul/PR, CEP 83540000"
    },
    {
        "id": "moto_72",
        "nome": "Ingrid Finau",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "08844434938",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_73",
        "nome": "Ronald Antonio Grille Acosta",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "80245573984",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 86249-595",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 86249-595"
    },
    {
        "id": "moto_74",
        "nome": "Douglas Ferreira Araujo",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "10635786982",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340"
    },
    {
        "id": "moto_75",
        "nome": "David Guedes Pereira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "12131058462",
        "email": "ebencer@hormail,com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80220-340"
    },
    {
        "id": "moto_76",
        "nome": "Marcos Moreira Leite",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "04602034950",
        "email": "moreiraleitegisele6@gmail.com",
        "endereco": "Rua dos jamins, nº 17, Colombo/PR, CEP 83411-250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua dos jamins, nº 17, Colombo/PR, CEP 83411-250"
    },
    {
        "id": "moto_77",
        "nome": "Bruce Yory Silva De Lima",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09425247994",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua rio Purus, nº 957, Curitiba/PR, CEP 83322250",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua rio Purus, nº 957, Curitiba/PR, CEP 83322250"
    },
    {
        "id": "moto_78",
        "nome": "Nemala Finanças Inteligentes Ltda",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "57769629000118",
        "email": "contato@nemala.com.br",
        "endereco": "Av. General Osorio D, nº 985, São Paulo/SP, CEP 69595-959",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Av. General Osorio D, nº 985, São Paulo/SP, CEP 69595-959"
    },
    {
        "id": "moto_79",
        "nome": "Helio Barbosa",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "84062746972",
        "email": "ebenezer@hotmail.com",
        "endereco": "Rua Treze de Maio, nº 343, Quatro Barras/PR, CEP 83420-000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Treze de Maio, nº 343, Quatro Barras/PR, CEP 83420-000"
    },
    {
        "id": "moto_80",
        "nome": "Guilherme Quadros Nascimento",
        "apelido": "",
        "whatsapp": "41992594109",
        "placa": "",
        "modeloMoto": "",
        "cpf": "55893889000175",
        "email": "nascimentoquadrosguilherme@gmail.com",
        "endereco": "Rua Ceu Azul, nº 704, Pinhais/PR, CEP 83325230",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Ceu Azul, nº 704, Pinhais/PR, CEP 83325230"
    },
    {
        "id": "moto_81",
        "nome": "Emanuelle Cristiane Ramos de Moraes",
        "apelido": "",
        "whatsapp": "41995590764",
        "placa": "",
        "modeloMoto": "",
        "cpf": "51037739000109",
        "email": "macrdm5@gmail.com",
        "endereco": "Rua Sao Bonifacio, nº 89, Curitiba/PR, CEP 81305470",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Sao Bonifacio, nº 89, Curitiba/PR, CEP 81305470"
    },
    {
        "id": "moto_82",
        "nome": "Patrick Ernandes Gonçalves",
        "apelido": "",
        "whatsapp": "41998279866",
        "placa": "",
        "modeloMoto": "",
        "cpf": "47038984000163",
        "email": "patrickernandesg@gmail.com",
        "endereco": "Rua Egito, nº 502, Colombo/PR, CEP 83405060",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Egito, nº 502, Colombo/PR, CEP 83405060"
    },
    {
        "id": "moto_83",
        "nome": "Renê Henrique",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "09582393980",
        "email": "ebenezer@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-959",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-959"
    },
    {
        "id": "moto_84",
        "nome": "Igor Bezerra Dos Santos",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "50100412000171",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Frederico Stadler Junior, nº 1886, Curitiba/PR, CEP 82810-230",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Frederico Stadler Junior, nº 1886, Curitiba/PR, CEP 82810-230"
    },
    {
        "id": "moto_85",
        "nome": "Emerson de Souza",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "03587011982",
        "email": "emerson.ebenezer@hotmail.com",
        "endereco": "Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Av Paraná, nº 2270, Fazenda Rio Grande/PR, CEP 83829010"
    },
    {
        "id": "moto_86",
        "nome": "Emilly Sanção da silva",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11501621980",
        "email": "ebenezer@hotmaiol",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-959",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 89595-959"
    },
    {
        "id": "moto_87",
        "nome": "Cleverson Luiz Da Silva Gimenez",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "59681590000108",
        "email": "Ebenezer@hotmail.com",
        "endereco": "nossa senhora da luz, nº 1046, Curitiba/PR, CEP 83503050",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: nossa senhora da luz, nº 1046, Curitiba/PR, CEP 83503050"
    },
    {
        "id": "moto_88",
        "nome": "Mateus Miranda Godoy",
        "apelido": "",
        "whatsapp": "41988710093",
        "placa": "",
        "modeloMoto": "",
        "cpf": "48988376000182",
        "email": "mateusgodmi@gmail.com",
        "endereco": "Rua Eduardo Carlos Pereira, nº 4125, Curitiba/PR, CEP 81020235",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eduardo Carlos Pereira, nº 4125, Curitiba/PR, CEP 81020235"
    },
    {
        "id": "moto_89",
        "nome": "Engracio Jose de Morais Filho",
        "apelido": "",
        "whatsapp": "41995070867",
        "placa": "",
        "modeloMoto": "",
        "cpf": "52559383000136",
        "email": "engraciopia@gmail.com",
        "endereco": "Rua Christina Barletta Tuoto, nº 12, Curitiba/PR, CEP 81170470",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Christina Barletta Tuoto, nº 12, Curitiba/PR, CEP 81170470"
    },
    {
        "id": "moto_90",
        "nome": "Brayan da Silva Franco de Oliveira",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "61166902000197",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Ambrosio Truchem, nº 245, Curitiba/PR, CEP 82810600",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Ambrosio Truchem, nº 245, Curitiba/PR, CEP 82810600"
    },
    {
        "id": "moto_91",
        "nome": "Jalisson Felipe Silva",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "12499324910",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Domingos Mocelin, nº 2, Curitiba/PR, CEP 81020-235",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Domingos Mocelin, nº 2, Curitiba/PR, CEP 81020-235"
    },
    {
        "id": "moto_92",
        "nome": "Ederson Camargo Da Silva",
        "apelido": "",
        "whatsapp": "28988057472",
        "placa": "",
        "modeloMoto": "",
        "cpf": "60619977000113",
        "email": "emkservicos@gmail.com",
        "endereco": "Rua Radialista Wilson Brustolin, nº 176, Curitiba/PR, CEP 81490456",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Radialista Wilson Brustolin, nº 176, Curitiba/PR, CEP 81490456"
    },
    {
        "id": "moto_93",
        "nome": "Samuel Brandt Tortora Junior",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "08193809971",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Santa Efigênia, nº 331, Curitiba/PR, CEP 83070-200",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Santa Efigênia, nº 331, Curitiba/PR, CEP 83070-200"
    },
    {
        "id": "moto_94",
        "nome": "Lucas Miranda Godoy",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "65774042000125",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Domingos Mocelin, nº 1, Curitiba/PR, CEP 81020-235",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Domingos Mocelin, nº 1, Curitiba/PR, CEP 81020-235"
    },
    {
        "id": "moto_95",
        "nome": "Thiago Cesar Gava Telles",
        "apelido": "",
        "whatsapp": "41996036764",
        "placa": "",
        "modeloMoto": "",
        "cpf": "62951010000160",
        "email": "thiagosyen@gmail.com",
        "endereco": "Rua Sao Salvador, nº 642, Curitiba/PR, CEP 82110380",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Sao Salvador, nº 642, Curitiba/PR, CEP 82110380"
    },
    {
        "id": "moto_96",
        "nome": "Nuevoplan Realty Ltda",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "61846506000100",
        "email": "aluguel@nuevoplan.com.br",
        "endereco": "AV MARECHAL MASCARENHAS DE MORAES, nº 1229, Curitiba/PR, CEP 82620-300",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: AV MARECHAL MASCARENHAS DE MORAES, nº 1229, Curitiba/PR, CEP 82620-300"
    },
    {
        "id": "moto_97",
        "nome": "Pablo Matias Gil",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "01265718997",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Alferes poli, nº 271, Curitiba/PR, CEP 80230-090",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Alferes poli, nº 271, Curitiba/PR, CEP 80230-090"
    },
    {
        "id": "moto_98",
        "nome": "Helielton Bernardo",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "8139927961",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340"
    },
    {
        "id": "moto_99",
        "nome": "Felipe Schadlich",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "08292180923",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340"
    },
    {
        "id": "moto_100",
        "nome": "Kaoane Ferreira",
        "apelido": "",
        "whatsapp": "41998819184",
        "placa": "",
        "modeloMoto": "",
        "cpf": "14132836916",
        "email": "Ebenezer@hotmail.com",
        "endereco": "Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Eugnio Parolin, nº 49, Curitiba/PR, CEP 80220340"
    },
    {
        "id": "moto_101",
        "nome": "Valentyna do Nascimento",
        "apelido": "",
        "whatsapp": "41997670425",
        "placa": "",
        "modeloMoto": "",
        "cpf": "60019250000103",
        "email": "valentynanasci@gmail.com",
        "endereco": "Rua Alcinda Borges de Almeida, nº 242, PR, CEP 83055522",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Alcinda Borges de Almeida, nº 242, PR, CEP 83055522"
    },
    {
        "id": "moto_102",
        "nome": "JHIERAUTTY WESLEY ANTONIO DA SILVA RODRIGUES 0",
        "apelido": "",
        "whatsapp": "",
        "placa": "",
        "modeloMoto": "",
        "cpf": "28538390000177",
        "email": "ebenezr@hotmail.com",
        "endereco": "Eugenio Parolin, nº 49, Curitiba/PR, CEP 80225-000",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Eugenio Parolin, nº 49, Curitiba/PR, CEP 80225-000"
    },
    {
        "id": "moto_103",
        "nome": "Alisson Adriano Porto",
        "apelido": "",
        "whatsapp": "41988888793",
        "placa": "",
        "modeloMoto": "",
        "cpf": "50853821000149",
        "email": "alissonporto1979@gmail.com",
        "endereco": "Rua José da Silva Santos, nº 60, Colombo/PR, CEP 83414430",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua José da Silva Santos, nº 60, Colombo/PR, CEP 83414430"
    },
    {
        "id": "moto_104",
        "nome": "Giovane Lucas iongblod",
        "apelido": "",
        "whatsapp": "41996207637",
        "placa": "",
        "modeloMoto": "",
        "cpf": "11450569978",
        "email": "vaneiongblod@hotmail.com",
        "endereco": "Rua Ana Biscaia de Andrade, nº 99, Curitiba/PR, CEP 81920-710",
        "limiteCredito": 350,
        "saldoDevedor": 0,
        "dataCadastro": "2026-08-26T15:56:32.311Z",
        "ativo": true,
        "observacao": "Endereço: Rua Ana Biscaia de Andrade, nº 99, Curitiba/PR, CEP 81920-710"
    }
];

const initialSales = [];

const initialPayments = [];

const initialUsers = [
    {
        id: 'usr_admin',
        username: 'admin',
        nome: 'Administrador da Loja',
        role: 'admin',
        pin: '552933'
    },
    {
        id: 'usr_balcao',
        username: 'balcao',
        nome: 'Atendente Balcão',
        role: 'balconista',
        pin: '1234'
    }
];

class KairosDB {
    constructor() {
        this.init();
    }

    init() {
        if (!localStorage.getItem(DB_KEY_PREFIX + 'settings')) {
            this.setSettings(initialSettings);
        }
        // Sincronização e Limpeza Definitiva do Estoque Oficial
        const currentProducts = this.getProducts();
        const hasOldProducts = currentProducts.length === 0 || currentProducts.some(p => p.id === 'prod_1' || p.codigo === 'OLEO-MOBIL-20W50' || p.categoria === 'Freios' || p.categoria === 'Pneus & Câmaras');
        if (hasOldProducts || localStorage.getItem(DB_KEY_PREFIX + 'products_v4') !== 'true') {
            this.setProducts(initialProducts);
            localStorage.setItem(DB_KEY_PREFIX + 'products_v4', 'true');
        }
        if (localStorage.getItem(DB_KEY_PREFIX + 'motoboys_v2') !== 'true') {
            localStorage.setItem(DB_KEY_PREFIX + 'motoboys_v2', 'true');
            this.setMotoboys(initialMotoboys);
        }
        if (!localStorage.getItem(DB_KEY_PREFIX + 'sales')) {
            this.setSales([]);
        }
        if (!localStorage.getItem(DB_KEY_PREFIX + 'payments')) {
            this.setPayments([]);
        }
        if (!localStorage.getItem(DB_KEY_PREFIX + 'users')) {
            this.setUsers(initialUsers);
        }

        // Limpeza Definitiva de Vendas e Pagamentos de Teste / Mock
        this.purgeOldMockData();
    }

    purgeOldMockData() {
        const currentSales = this.getSales();
        const realSales = currentSales.filter(s => 
            !s.id.startsWith('VENDA-20260224') && 
            !s.id.startsWith('VENDA-20260225') && 
            !s.id.startsWith('VENDA-20260226-003') &&
            s.id !== 'VENDA-20260224-001' && 
            s.id !== 'VENDA-20260225-001' && 
            s.id !== 'VENDA-20260225-002' && 
            s.id !== 'VENDA-20260226-003'
        );
        this.setSales(realSales);

        const currentPayments = this.getPayments();
        const realPayments = currentPayments.filter(p => !p.id.startsWith('PAG-20260225'));
        this.setPayments(realPayments);

        // Recalcular saldo devedor de todos os motoboys com precisão
        const motoboys = this.getMotoboys();
        motoboys.forEach(m => {
            const pendingSalesTotal = realSales
                .filter(s => s.motoboyId === m.id && s.tipoPagamento === 'a_prazo')
                .reduce((acc, s) => acc + (Number(s.total) || 0), 0);
            
            const paymentsTotal = realPayments
                .filter(p => p.motoboyId === m.id)
                .reduce((acc, p) => acc + (Number(p.valor) || 0), 0);
            
            m.saldoDevedor = Math.max(0, pendingSalesTotal - paymentsTotal);
        });
        this.setMotoboys(motoboys);
        return { salesCount: realSales.length, paymentsCount: realPayments.length };
    }

    // Usuários e Autenticação (Passo 1 & Passo 2)
    getUsers() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'users')) || initialUsers;
        } catch (e) {
            return initialUsers;
        }
    }
    setUsers(users) {
        localStorage.setItem(DB_KEY_PREFIX + 'users', JSON.stringify(users));
    }
    getCurrentUser() {
        try {
            return JSON.parse(sessionStorage.getItem(DB_KEY_PREFIX + 'session_user')) || null;
        } catch (e) {
            return null;
        }
    }
    setCurrentUser(user) {
        if (user) {
            sessionStorage.setItem(DB_KEY_PREFIX + 'session_user', JSON.stringify(user));
        } else {
            sessionStorage.removeItem(DB_KEY_PREFIX + 'session_user');
        }
    }
    login(username, pin) {
        const cleanUsername = (username || 'admin').trim().toLowerCase();
        const cleanPin = String(pin || '').trim();

        if (!cleanPin) return null;

        const users = this.getUsers();
        const user = users.find(u => u.username.toLowerCase() === cleanUsername && String(u.pin).trim() === cleanPin);

        if (user) {
            const sessionData = {
                id: user.id,
                username: user.username,
                nome: user.nome,
                role: user.role,
                loginTime: new Date().toISOString()
            };
            this.setCurrentUser(sessionData);
            return sessionData;
        }
        return null;
    }
    logout() {
        this.setCurrentUser(null);
    }
    updateUserPin(userId, newPin) {
        const users = this.getUsers();
        const user = users.find(u => u.id === userId);
        if (user) {
            user.pin = String(newPin).trim();
            this.setUsers(users);
            return true;
        }
        return false;
    }

    // Configurações de Nuvem (Passo 3)
    getCloudConfig() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'cloud_config')) || {
                enabled: false,
                provider: 'custom',
                apiUrl: '',
                apiKey: '',
                lastSync: null
            };
        } catch (e) {
            return { enabled: false, provider: 'custom', apiUrl: '', apiKey: '', lastSync: null };
        }
    }
    setCloudConfig(config) {
        localStorage.setItem(DB_KEY_PREFIX + 'cloud_config', JSON.stringify(config));
    }

    // Configurações
    getSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'settings'));
            return saved ? { ...initialSettings, ...saved } : initialSettings;
        } catch (e) {
            return initialSettings;
        }
    }
    setSettings(settings) {
        const current = this.getSettings();
        const updated = { ...current, ...settings };
        localStorage.setItem(DB_KEY_PREFIX + 'settings', JSON.stringify(updated));
    }

    // Produtos
    getProducts() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'products')) || [];
        } catch (e) {
            return [];
        }
    }
    setProducts(products) {
        localStorage.setItem(DB_KEY_PREFIX + 'products', JSON.stringify(products));
    }
    saveProduct(product) {
        const products = this.getProducts();
        if (product.id) {
            const index = products.findIndex(p => p.id === product.id);
            if (index !== -1) {
                products[index] = { ...products[index], ...product };
            }
        } else {
            product.id = 'prod_' + Date.now();
            products.push(product);
        }
        this.setProducts(products);
        return product;
    }
    deleteProduct(id) {
        const products = this.getProducts().filter(p => p.id !== id);
        this.setProducts(products);
    }
    updateStock(productId, quantityDelta) {
        const products = this.getProducts();
        const product = products.find(p => p.id === productId);
        if (product) {
            product.estoque = Math.max(0, (Number(product.estoque) || 0) + Number(quantityDelta));
            this.setProducts(products);
            return product;
        }
        return null;
    }

    // Motoboys
    getMotoboys() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'motoboys')) || [];
        } catch (e) {
            return [];
        }
    }
    setMotoboys(motoboys) {
        localStorage.setItem(DB_KEY_PREFIX + 'motoboys', JSON.stringify(motoboys));
    }
    getMotoboyById(id) {
        return this.getMotoboys().find(m => m.id === id) || null;
    }
    saveMotoboy(motoboy) {
        const motoboys = this.getMotoboys();
        if (motoboy.id) {
            const index = motoboys.findIndex(m => m.id === motoboy.id);
            if (index !== -1) {
                motoboys[index] = { ...motoboys[index], ...motoboy };
            }
        } else {
            motoboy.id = 'moto_' + Date.now();
            motoboy.dataCadastro = new Date().toISOString();
            motoboy.saldoDevedor = Number(motoboy.saldoDevedor) || 0;
            motoboy.ativo = motoboy.ativo !== false;
            motoboys.push(motoboy);
        }
        this.setMotoboys(motoboys);
        return motoboy;
    }
    deleteMotoboy(id) {
        const motoboys = this.getMotoboys().filter(m => m.id !== id);
        this.setMotoboys(motoboys);
    }
    updateMotoboyBalance(motoboyId, valorDelta) {
        const motoboys = this.getMotoboys();
        const motoboy = motoboys.find(m => m.id === motoboyId);
        if (motoboy) {
            const novoSaldo = Math.max(0, (Number(motoboy.saldoDevedor) || 0) + Number(valorDelta));
            motoboy.saldoDevedor = Math.round(novoSaldo * 100) / 100;
            this.setMotoboys(motoboys);
            return motoboy;
        }
        return null;
    }

    // Vendas
    getSales() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'sales')) || [];
        } catch (e) {
            return [];
        }
    }
    setSales(sales) {
        localStorage.setItem(DB_KEY_PREFIX + 'sales', JSON.stringify(sales));
    }
    saveSale(sale) {
        const sales = this.getSales();
        if (!sale.id) {
            const now = new Date();
            const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
            const randomSuffix = Math.floor(100 + Math.random() * 900);
            sale.id = `VENDA-${dateStr}-${randomSuffix}`;
            sale.data = now.toISOString();
        }

        // Baixar estoque dos itens
        if (sale.itens && Array.isArray(sale.itens)) {
            sale.itens.forEach(item => {
                if (item.produtoId) {
                    this.updateStock(item.produtoId, -Number(item.qtd));
                }
            });
        }

        // Se for a prazo / conta do motoboy, atualizar saldo devedor
        if (sale.tipoPagamento === 'a_prazo' && sale.motoboyId) {
            this.updateMotoboyBalance(sale.motoboyId, sale.total);
            sale.status = 'pendente';
        } else {
            sale.status = 'pago';
        }

        sales.unshift(sale);
        this.setSales(sales);
        return sale;
    }

    getSaleById(id) {
        return this.getSales().find(s => s.id === id) || null;
    }

    updateSale(id, newSaleData) {
        const sales = this.getSales();
        const saleIndex = sales.findIndex(s => s.id === id);
        if (saleIndex === -1) throw new Error('Venda não encontrada');

        const oldSale = sales[saleIndex];

        // 1. Devolver estoque anterior
        if (oldSale.itens && Array.isArray(oldSale.itens)) {
            oldSale.itens.forEach(item => {
                if (item.produtoId) {
                    this.updateStock(item.produtoId, Number(item.qtd));
                }
            });
        }

        // 2. Subtrair novo estoque
        if (newSaleData.itens && Array.isArray(newSaleData.itens)) {
            newSaleData.itens.forEach(item => {
                if (item.produtoId) {
                    this.updateStock(item.produtoId, -Number(item.qtd));
                }
            });
        }

        // 3. Ajustar saldo do motoboy se for venda a prazo
        const oldTotal = Number(oldSale.total) || 0;
        const newTotal = Number(newSaleData.total) || 0;

        if (oldSale.tipoPagamento === 'a_prazo' && newSaleData.tipoPagamento === 'a_prazo') {
            if (oldSale.motoboyId === newSaleData.motoboyId) {
                const diff = newTotal - oldTotal;
                if (diff !== 0) {
                    this.updateMotoboyBalance(newSaleData.motoboyId, diff);
                }
            } else {
                if (oldSale.motoboyId) this.updateMotoboyBalance(oldSale.motoboyId, -oldTotal);
                if (newSaleData.motoboyId) this.updateMotoboyBalance(newSaleData.motoboyId, newTotal);
            }
        } else if (oldSale.tipoPagamento === 'a_prazo' && newSaleData.tipoPagamento !== 'a_prazo') {
            if (oldSale.motoboyId) this.updateMotoboyBalance(oldSale.motoboyId, -oldTotal);
            newSaleData.status = 'pago';
        } else if (oldSale.tipoPagamento !== 'a_prazo' && newSaleData.tipoPagamento === 'a_prazo') {
            if (newSaleData.motoboyId) this.updateMotoboyBalance(newSaleData.motoboyId, newTotal);
            newSaleData.status = 'pendente';
        }

        const mergedSale = {
            ...oldSale,
            ...newSaleData,
            id: oldSale.id,
            dataModificacao: new Date().toISOString()
        };

        sales[saleIndex] = mergedSale;
        this.setSales(sales);
        return mergedSale;
    }

    deleteSale(id) {
        const sales = this.getSales();
        const saleIndex = sales.findIndex(s => s.id === id);
        if (saleIndex === -1) throw new Error('Venda não encontrada');

        const sale = sales[saleIndex];

        // 1. Devolver itens ao estoque
        if (sale.itens && Array.isArray(sale.itens)) {
            sale.itens.forEach(item => {
                if (item.produtoId) {
                    this.updateStock(item.produtoId, Number(item.qtd));
                }
            });
        }

        // 2. Reverter saldo devedor do motoboy caso pendente
        if (sale.tipoPagamento === 'a_prazo' && sale.motoboyId && sale.status === 'pendente') {
            this.updateMotoboyBalance(sale.motoboyId, -Number(sale.total));
        }

        sales.splice(saleIndex, 1);
        this.setSales(sales);
        return sale;
    }

    deletePayment(id) {
        const payments = this.getPayments();
        const paymentIndex = payments.findIndex(p => p.id === id);
        if (paymentIndex === -1) throw new Error('Pagamento não encontrado');

        const payment = payments[paymentIndex];
        if (payment.motoboyId) {
            this.updateMotoboyBalance(payment.motoboyId, Number(payment.valor));
        }

        payments.splice(paymentIndex, 1);
        this.setPayments(payments);
        return payment;
    }

    // Pagamentos / Quitações de débitos
    getPayments() {
        try {
            return JSON.parse(localStorage.getItem(DB_KEY_PREFIX + 'payments')) || [];
        } catch (e) {
            return [];
        }
    }
    setPayments(payments) {
        localStorage.setItem(DB_KEY_PREFIX + 'payments', JSON.stringify(payments));
    }
    registerPayment(motoboyId, valor, formaPagamento = 'pix', observacao = '') {
        const motoboy = this.getMotoboyById(motoboyId);
        if (!motoboy) throw new Error('Motoboy não encontrado');

        const valorPago = Number(valor);
        if (isNaN(valorPago) || valorPago <= 0) throw new Error('Valor inválido para pagamento');

        const saldoAnterior = Number(motoboy.saldoDevedor) || 0;
        const saldoRestante = Math.max(0, saldoAnterior - valorPago);

        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
        const payment = {
            id: `PAG-${dateStr}-${Math.floor(100 + Math.random() * 900)}`,
            data: now.toISOString(),
            motoboyId: motoboy.id,
            motoboyNome: motoboy.nome,
            valor: valorPago,
            formaPagamento,
            observacao,
            saldoAnterior,
            saldoRestante
        };

        // Atualizar saldo do motoboy
        this.updateMotoboyBalance(motoboy.id, -valorPago);

        // Se a dívida for quitada por completo, marcar vendas pendentes como pagas
        if (saldoRestante === 0) {
            const sales = this.getSales();
            sales.forEach(s => {
                if (s.motoboyId === motoboy.id && s.status === 'pendente') {
                    s.status = 'pago';
                    s.dataQuitacao = now.toISOString();
                }
            });
            this.setSales(sales);
        }

        const payments = this.getPayments();
        payments.unshift(payment);
        this.setPayments(payments);
        return payment;
    }

    // Exportação e Importação de Backup
    exportData() {
        const data = {
            version: '1.0',
            exportedAt: new Date().toISOString(),
            settings: this.getSettings(),
            products: this.getProducts(),
            motoboys: this.getMotoboys(),
            sales: this.getSales(),
            payments: this.getPayments(),
            users: this.getUsers(),
            cloudConfig: this.getCloudConfig()
        };
        return JSON.stringify(data, null, 2);
    }

    importData(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (!data.products || !data.motoboys) {
                throw new Error('Formato de arquivo inválido. Estrutura incompatível.');
            }
            if (data.settings) this.setSettings(data.settings);
            if (data.products) this.setProducts(data.products);
            if (data.motoboys) this.setMotoboys(data.motoboys);
            if (data.sales) this.setSales(data.sales);
            if (data.payments) this.setPayments(data.payments);
            if (data.users) this.setUsers(data.users);
            if (data.cloudConfig) this.setCloudConfig(data.cloudConfig);
            return true;
        } catch (e) {
            console.error('Erro ao importar backup:', e);
            throw e;
        }
    }

    resetToDefault() {
        this.setSettings(initialSettings);
        this.setProducts(initialProducts);
        this.setMotoboys(initialMotoboys);
        this.setSales(initialSales);
        this.setPayments(initialPayments);
        this.setUsers(initialUsers);
    }
}

// Instância global do DB
window.db = new KairosDB();
