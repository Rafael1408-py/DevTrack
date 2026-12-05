package com.devtrack.config;

import com.devtrack.entity.Project;
import com.devtrack.entity.Task;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.repository.ProjectRepository;
import com.devtrack.repository.TaskRepository;
import com.devtrack.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * Dados de demonstração OPCIONAIS. Só roda com {@code app.demo-data.enabled=true}
 * (variável DEMO_DATA_ENABLED) e nunca duplica: se o usuário demo já existe, não faz nada.
 */
@Component
@ConditionalOnProperty(name = "app.demo-data.enabled", havingValue = "true")
public class DemoDataLoader implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataLoader.class);

    static final String DEMO_EMAIL = "demo@devtrack.com";
    static final String DEMO_PASSWORD = "demo12345";

    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataLoader(UserRepository userRepository,
                          ProjectRepository projectRepository,
                          TaskRepository taskRepository,
                          PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.existsByEmail(DEMO_EMAIL)) {
            return;
        }

        User user = userRepository.save(new User("Usuário Demo", DEMO_EMAIL, passwordEncoder.encode(DEMO_PASSWORD)));
        LocalDate today = LocalDate.now();

        Project api = projectRepository.save(new Project(
                "API de Pagamentos", "Serviço REST com Spring Boot para processar pagamentos.", user));
        Project site = projectRepository.save(new Project(
                "Redesign do Portfólio", "Nova versão do site pessoal com React e Vite.", user));
        Project estudos = projectRepository.save(new Project(
                "Estudos de Java", "Plano de estudos: Streams, JPA, testes e Docker.", user));

        taskRepository.save(new Task("Modelar entidades e relacionamentos", "Definir User, Order e Payment.",
                TaskStatus.CONCLUIDA, TaskPriority.ALTA, today.minusDays(10), api));
        taskRepository.save(new Task("Implementar autenticação JWT", "Login, registro e filtro de segurança.",
                TaskStatus.CONCLUIDA, TaskPriority.ALTA, today.minusDays(5), api));
        taskRepository.save(new Task("Criar endpoints de pagamento", "POST /payments com validação.",
                TaskStatus.EM_ANDAMENTO, TaskPriority.ALTA, today.plusDays(3), api));
        taskRepository.save(new Task("Escrever testes de integração", "Usar Testcontainers com PostgreSQL.",
                TaskStatus.PENDENTE, TaskPriority.MEDIA, today.plusDays(10), api));
        taskRepository.save(new Task("Documentar API no Swagger", null,
                TaskStatus.PENDENTE, TaskPriority.BAIXA, today.minusDays(2), api));

        taskRepository.save(new Task("Definir identidade visual", "Paleta, tipografia e componentes.",
                TaskStatus.CONCLUIDA, TaskPriority.MEDIA, today.minusDays(7), site));
        taskRepository.save(new Task("Construir página de projetos", "Cards com filtros por tecnologia.",
                TaskStatus.EM_ANDAMENTO, TaskPriority.MEDIA, today.plusDays(5), site));
        taskRepository.save(new Task("Publicar no GitHub Pages", null,
                TaskStatus.PENDENTE, TaskPriority.BAIXA, today.plusDays(20), site));

        taskRepository.save(new Task("Revisar Streams e Optional", "Exercícios práticos de API funcional.",
                TaskStatus.EM_ANDAMENTO, TaskPriority.MEDIA, today.plusDays(1), estudos));
        taskRepository.save(new Task("Estudar JPA e N+1", "Entender fetch lazy/eager e EntityGraph.",
                TaskStatus.PENDENTE, TaskPriority.ALTA, today.plusDays(7), estudos));

        log.info("Dados de demonstração criados. Login: {} / {}", DEMO_EMAIL, DEMO_PASSWORD);
    }
}
