import { Entity, PrimaryColumn, ManyToOne, JoinColumn, CreateDateColumn } from 'typeorm';
import { ProjectCollaborator } from '@domain/entities/Project';
import { ProjectEntity } from './ProjectEntity';
import { UserEntity } from './UserEntity';

@Entity('project_collaborators')
export class ProjectCollaboratorEntity implements ProjectCollaborator {
  @PrimaryColumn({ name: 'project_id' })
  projectId!: string;

  @PrimaryColumn({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => ProjectEntity, (project) => project.collaborators, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'project_id' })
  project!: ProjectEntity;

  @ManyToOne(() => UserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;

  @CreateDateColumn({ name: 'added_at' })
  addedAt!: Date;
}

