package com.devtrack.service;

import com.devtrack.dto.task.TaskRequest;
import com.devtrack.dto.task.TaskResponse;
import com.devtrack.entity.Project;
import com.devtrack.entity.Task;
import com.devtrack.entity.TaskPriority;
import com.devtrack.entity.TaskStatus;
import com.devtrack.entity.User;
import com.devtrack.exception.ResourceNotFoundException;
import com.devtrack.repository.ProjectRepository;
import com.devtrack.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TaskServiceTest {

    @Mock
    private TaskRepository taskRepository;

    @Mock
    private ProjectRepository projectRepository;

    private TaskService service;
    private User user;
    private Project project;

    @BeforeEach
    void setUp() {
        service = new TaskService(taskRepository, projectRepository);

        user = new User("Ana", "ana@devtrack.com", "hash");
        ReflectionTestUtils.setField(user, "id", 1L);

        project = new Project("Projeto A", null, user);
        ReflectionTestUtils.setField(project, "id", 10L);
    }

    @Test
    void createRejectsProjectsThatBelongToAnotherUser() {
        when(projectRepository.findByIdAndOwnerId(99L, 1L)).thenReturn(Optional.empty());
        TaskRequest request = new TaskRequest(99L, "Tarefa", null, TaskPriority.ALTA, null, null);

        assertThatThrownBy(() -> service.create(user, request))
                .isInstanceOf(ResourceNotFoundException.class);

        verify(taskRepository, never()).save(any());
    }

    @Test
    void createDefaultsStatusToPendente() {
        when(projectRepository.findByIdAndOwnerId(10L, 1L)).thenReturn(Optional.of(project));
        when(taskRepository.save(any(Task.class))).thenAnswer(invocation -> invocation.getArgument(0));
        TaskRequest request = new TaskRequest(10L, "  Tarefa  ", "  ", TaskPriority.MEDIA, null, null);

        TaskResponse response = service.create(user, request);

        assertThat(response.status()).isEqualTo(TaskStatus.PENDENTE);
        assertThat(response.title()).isEqualTo("Tarefa");
        assertThat(response.description()).isNull();
        assertThat(response.completedAt()).isNull();
    }

    @Test
    void completingATaskRegistersCompletionTimeAndReopeningClearsIt() {
        Task task = new Task("Tarefa", null, TaskStatus.PENDENTE, TaskPriority.BAIXA, null, project);
        when(taskRepository.findByIdAndProjectOwnerId(5L, 1L)).thenReturn(Optional.of(task));

        TaskResponse completed = service.updateStatus(user, 5L, TaskStatus.CONCLUIDA);
        assertThat(completed.completedAt()).isNotNull();

        TaskResponse reopened = service.updateStatus(user, 5L, TaskStatus.EM_ANDAMENTO);
        assertThat(reopened.completedAt()).isNull();
    }

    @Test
    void getReturnsNotFoundForTasksOfOtherUsers() {
        when(taskRepository.findByIdAndProjectOwnerId(7L, 1L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.get(user, 7L))
                .isInstanceOf(ResourceNotFoundException.class)
                .hasMessage("Tarefa não encontrada");
    }
}
