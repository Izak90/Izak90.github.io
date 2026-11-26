'use strict';
// Shared content for the website and both PDF versions. No inferred metrics or certificate dates.
window.cvContent = {
  pt: {
    locale: 'pt-PT', location: 'Lisboa, Portugal', nav: ['Experiência', 'Competências', 'Formação'], contact: 'Vamos conversar',
    headline: 'Engenharia com<br>visão de equipa.', intro: 'Transformo sistemas complexos em soluções robustas. Do backend Java à liderança de equipas, construo software pensado para evoluir.',
    explore: 'Explorar percurso', download: 'Descarregar CV em PDF', pdfLabel: 'CV para candidaturas', pdfNote: 'PDF A4 com texto selecionável, numa só coluna e com secções completas.',
    focus: 'O MEU FOCO', verbs: 'Construir.<br>Integrar.<br><em>Evoluir.</em>', certification: 'Certificação',
    headings: ['Resumo profissional', 'Competências essenciais', 'Principais realizações', 'Experiência profissional', 'Formação académica', 'Certificações'],
    summary: 'Java Backend Developer nos setores da energia, banca e administração pública. Experiência com Java, Spring Boot e Quarkus, migração para microserviços e integração REST/SOAP. Combino desenvolvimento backend com liderança de equipas, mentoria e práticas de qualidade e entrega contínua.',
    labels: { employer: 'Empregador', client: 'Cliente', organisation: 'Entidade', data: 'Dados', services: 'Serviços', primary: 'Especialização', additional: 'Ferramentas e práticas' },
    all: 'Todas', categories: ['Backend', 'Entrega & qualidade', 'Equipas'], count: 'grupos de competências apresentados.',
    skills: [
      ['Linguagens', 'Java 8, 11 e 17; T-SQL; PL/SQL; C# .NET', 'backend'],
      ['Frameworks', 'Spring Boot; Quarkus; Vaadin', 'backend'],
      ['Arquitetura e integração', 'Microserviços; APIs REST; SOAP; arquitetura orientada a eventos; Oracle SOA Suite; Swagger / OpenAPI', 'backend'],
      ['Bases de dados', 'Oracle Database; SQL Server; MongoDB', 'backend'],
      ['Entrega e ferramentas', 'Jenkins; GitHub Actions; Docker; Kubernetes; Git; WebLogic; Kafka UI; Log Analytics; Sonar; Nexus', 'delivery'],
      ['Qualidade de software', 'Testes unitários, de integração, performance, regressão e APIs; revisão de código', 'delivery'],
      ['Desenvolvimento assistido por IA', 'Inteligência artificial aplicada à aceleração do desenvolvimento e à melhoria de processos', 'delivery'],
      ['Liderança e metodologias', 'Coordenação de equipas; mentoria; comunicação com stakeholders; resolução de conflitos; priorização; Scrum; Kanban', 'people'],
      ['Idiomas', 'Português: nativo; Inglês: fluente', 'people']
    ],
    achievements: [
      ['Modernização · EDP', 'Contributo para a migração de uma aplicação monolítica para microserviços com Quarkus e Spring Boot.'],
      ['Entrega · EDP', 'Utilização de Jenkins e GitHub Actions para simplificar os workflows de CI/CD.'],
      ['Liderança · Autoridade Tributária', 'Coordenação de equipa com Kanban e contributo para a evolução de aplicações e integrações REST/SOAP.'],
      ['Qualidade · EDP', 'Otimização do acesso a SQL Server e MongoDB e implementação de testes unitários e de integração.'],
    ],
    jobs: [
      ['Java Backend Developer', 'Autoridade Tributária e Aduaneira | Minsait', 'Fev 2025 – Presente', [
        'Liderança de uma equipa responsável pela manutenção e evolução de aplicações empresariais; coordenação de tarefas e prioridades com Kanban.',
        'Desenho e revisão de APIs REST e serviços SOAP para integração com aplicações externas.',
        'Gestão de deployments em WebLogic 12c e colaboração com equipas de infraestrutura para assegurar a fiabilidade dos sistemas.',
        'Otimização de consultas e estruturas de dados em Oracle 19c e planeamento da modernização da stack Java.'
      ], 'Java 8; Spring Boot 2.7.15; Oracle 19c; REST; SOAP; WebLogic 12c; Git (TFS); Kanban'],
      ['Java Backend Developer', 'EDP | Minsait', 'Jul 2020 – Jan 2025', [
        'Participação na migração de uma aplicação monolítica para microserviços e desenvolvimento backend com Quarkus e Spring Boot.',
        'Utilização de pipelines Jenkins e GitHub Actions para simplificar os processos de entrega.',
        'Coordenação de subequipas durante a expansão do projeto e acompanhamento de entregas e qualidade.',
        'Otimização do acesso a SQL Server e MongoDB e implementação de testes unitários e de integração.'
      ], 'Java 11/17; Quarkus; Spring Boot; SQL Server; MongoDB; REST APIs; Jenkins; GitHub Actions; Git; Scrum'],
      ['Oracle SOA Suite Developer', 'EDP | Indra', 'Jun 2018 – Jun 2020', ['Desenvolvimento de soluções de middleware com Oracle SOA Suite para integração e automatização de sistemas empresariais.', 'Colaboração com várias equipas para entregar soluções dentro dos prazos do projeto.'], 'Oracle SOA Suite; Oracle Database; SOAP; Git; Scrum'],
      ['C# .NET Developer', 'Millennium bcp | AskBlue', 'Mai 2017 – Mai 2018', ['Desenvolvimento e manutenção de uma aplicação de core banking, com foco na estabilidade e desempenho das operações financeiras.'], 'C# .NET; SQL Server'],
      ['Planeamento e Gestão', 'Universidade EDP | EDP', 'Mai 2016 – Jan 2017', ['Gestão e programação do plano anual da Universidade EDP, promovendo a partilha de conhecimento interno e o desenvolvimento de competências dos colaboradores.'], '']
    ],
    education: [
      ['Mestrado Integrado em Engenharia Eletrotécnica e de Computadores', 'Faculdade de Engenharia da Universidade do Porto', '2008 – 2015'],
      ['Curso Científico-Tecnológico de Eletrotecnia e Automação', 'Colégio Internato dos Carvalhos', '2005 – 2008']
    ],
    cert: 'Java OCA — Oracle Certified Associate', technologies: 'Tecnologias', print: 'Imprimir / guardar PDF', top: 'Voltar ao início', closing: 'O próximo desafio<br>começa com uma conversa.', linkedin: 'Encontramo-nos no LinkedIn', skip: 'Saltar para o conteúdo', language: 'Idioma do currículo', preview: 'Ver versão para candidatura'
  },
  en: {
    locale: 'en-GB', location: 'Lisbon, Portugal', nav: ['Experience', 'Skills', 'Education'], contact: 'Let’s talk',
    headline: 'Engineering with<br>a team perspective.', intro: 'I turn complex systems into robust solutions. From Java backend development to team leadership, I build software designed to evolve.',
    explore: 'Explore my experience', download: 'Download CV as PDF', pdfLabel: 'Application CV', pdfNote: 'Single-column A4 PDF with selectable text and complete sections.',
    focus: 'MY FOCUS', verbs: 'Build.<br>Integrate.<br><em>Evolve.</em>', certification: 'Certification',
    headings: ['Professional Summary', 'Core Skills', 'Key Achievements', 'Professional Experience', 'Education', 'Certifications'],
    summary: 'Java Backend Developer across energy, banking and public administration. Experience with Java, Spring Boot and Quarkus, microservices migration and REST/SOAP integration. Combines backend development with team leadership, mentoring, software quality and continuous delivery practices.',
    labels: { employer: 'Employer', client: 'Client', organisation: 'Organisation', data: 'Data', services: 'Services', primary: 'Specialisation', additional: 'Tools and practices' },
    all: 'All', categories: ['Backend', 'Delivery & quality', 'Teams'], count: 'skill groups displayed.',
    skills: [
      ['Programming languages', 'Java 8, 11 and 17; T-SQL; PL/SQL; C# .NET', 'backend'],
      ['Frameworks', 'Spring Boot; Quarkus; Vaadin', 'backend'],
      ['Architecture and integration', 'Microservices; REST APIs; SOAP; event-driven architecture; Oracle SOA Suite; Swagger / OpenAPI', 'backend'],
      ['Databases', 'Oracle Database; SQL Server; MongoDB', 'backend'],
      ['Delivery and tools', 'Jenkins; GitHub Actions; Docker; Kubernetes; Git; WebLogic; Kafka UI; Log Analytics; Sonar; Nexus', 'delivery'],
      ['Software quality', 'Unit, integration, performance, regression and API testing; code reviews', 'delivery'],
      ['AI-assisted development', 'Artificial intelligence applied to accelerating development and improving processes', 'delivery'],
      ['Leadership and methodologies', 'Team coordination; mentoring; stakeholder communication; conflict resolution; prioritisation; Scrum; Kanban', 'people'],
      ['Languages', 'Portuguese: native; English: fluent', 'people']
    ],
    achievements: [
      ['Modernisation · EDP', 'Contributed to migrating a monolithic application to microservices with Quarkus and Spring Boot.'],
      ['Delivery · EDP', 'Used Jenkins and GitHub Actions to streamline CI/CD workflows.'],
      ['Leadership · Tax and Customs Authority', 'Coordinated a team using Kanban and contributed to application evolution and REST/SOAP integrations.'],
      ['Quality · EDP', 'Optimised access to SQL Server and MongoDB and implemented unit and integration testing.']
    ],
    jobs: [
      ['Java Backend Developer', 'Portuguese Tax and Customs Authority | Minsait', 'Feb 2025 – Present', [
        'Led a team responsible for maintaining and evolving enterprise applications; coordinated tasks and priorities using Kanban.',
        'Designed and reviewed REST APIs and SOAP services for integration with external applications.',
        'Managed deployments on WebLogic 12c and collaborated with infrastructure teams to ensure system reliability.',
        'Optimised queries and data structures in Oracle 19c and planned modernisation of the Java stack.'
      ], 'Java 8; Spring Boot 2.7.15; Oracle 19c; REST; SOAP; WebLogic 12c; Git (TFS); Kanban'],
      ['Java Backend Developer', 'EDP | Minsait', 'Jul 2020 – Jan 2025', [
        'Contributed to the migration of a monolithic application to microservices and developed backend services with Quarkus and Spring Boot.',
        'Used Jenkins and GitHub Actions pipelines to streamline delivery workflows.',
        'Coordinated sub-teams during project expansion and monitored delivery and quality.',
        'Optimised access to SQL Server and MongoDB and implemented unit and integration tests.'
      ], 'Java 11/17; Quarkus; Spring Boot; SQL Server; MongoDB; REST APIs; Jenkins; GitHub Actions; Git; Scrum'],
      ['Oracle SOA Suite Developer', 'EDP | Indra', 'Jun 2018 – Jun 2020', ['Developed enterprise middleware solutions with Oracle SOA Suite for system integration and automation.', 'Collaborated across teams to deliver solutions within project timelines.'], 'Oracle SOA Suite; Oracle Database; SOAP; Git; Scrum'],
      ['C# .NET Developer', 'Millennium bcp | AskBlue', 'May 2017 – May 2018', ['Developed and maintained a core banking application, focusing on stability and performance for financial operations.'], 'C# .NET; SQL Server'],
      ['Planning and Management', 'EDP University | EDP', 'May 2016 – Jan 2017', ['Managed and scheduled the EDP University annual plan, promoting internal knowledge sharing and employee skills development.'], '']
    ],
    education: [
      ['Integrated Master’s in Electrical and Computer Engineering', 'Faculty of Engineering, University of Porto', '2008 – 2015'],
      ['Scientific and Technological Course in Electrotechnics and Automation', 'Colégio Internato dos Carvalhos', '2005 – 2008']
    ],
    cert: 'Java OCA — Oracle Certified Associate', technologies: 'Technologies', print: 'Print / save PDF', top: 'Back to top', closing: 'The next challenge<br>starts with a conversation.', linkedin: 'Connect on LinkedIn', skip: 'Skip to content', language: 'CV language', preview: 'View application version'
  }
};
