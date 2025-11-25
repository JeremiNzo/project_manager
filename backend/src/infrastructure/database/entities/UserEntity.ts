import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { User, UserRole } from '@domain/entities/User';
import { ProjectEntity } from './ProjectEntity';
import { TaskEntity } from './TaskEntity';

@Entity('users')
export class UserEntity implements User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ name: 'first_name' })
  firstName!: string;

  @Column({ name: 'last_name' })
  lastName!: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role!: UserRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToMany(() => ProjectEntity, (project) => project.owner)
  ownedProjects!: ProjectEntity[];

  @OneToMany(() => TaskEntity, (task) => task.createdBy)
  createdTasks!: TaskEntity[];

  @OneToMany(() => TaskEntity, (task) => task.assignedTo)
  assignedTasks!: TaskEntity[];
}

