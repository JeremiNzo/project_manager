import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Task, TaskStatus, TaskPriority } from '@domain/entities/Task';
import { ProjectEntity } from './ProjectEntity';
import { UserEntity } from './UserEntity';

@Entity('tasks')
export class TaskEntity implements Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  status!: TaskStatus;

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority!: TaskPriority;

  @Column({ name: 'project_id' })
  projectId!: string;

  @ManyToOne(() => ProjectEntity, (project) => project.tasks, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project!: ProjectEntity;

  @Column({ name: 'assigned_to_id', nullable: true })
  assignedToId!: string | null;

  @ManyToOne(() => UserEntity, (user) => user.assignedTasks, { nullable: true })
  @JoinColumn({ name: 'assigned_to_id' })
  assignedTo!: UserEntity | null;

  @Column({ name: 'created_by_id' })
  createdById!: string;

  @ManyToOne(() => UserEntity, (user) => user.createdTasks)
  @JoinColumn({ name: 'created_by_id' })
  createdBy!: UserEntity;

  @Column({ name: 'due_date', type: 'datetime', nullable: true })
  dueDate!: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}

