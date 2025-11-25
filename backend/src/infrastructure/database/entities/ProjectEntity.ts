import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Project } from '@domain/entities/Project';
import { UserEntity } from './UserEntity';
import { TaskEntity } from './TaskEntity';
import { ProjectCollaboratorEntity } from './ProjectCollaboratorEntity';

@Entity('projects')
export class ProjectEntity implements Project {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ name: 'owner_id' })
  ownerId!: string;

  @ManyToOne(() => UserEntity, (user) => user.ownedProjects)
  @JoinColumn({ name: 'owner_id' })
  owner!: UserEntity;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => TaskEntity, (task) => task.project)
  tasks!: TaskEntity[];

  @OneToMany(() => ProjectCollaboratorEntity, (collaborator) => collaborator.project)
  collaborators!: ProjectCollaboratorEntity[];
}

