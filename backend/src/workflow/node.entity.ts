import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { WorkflowVersion } from './workflow-version.entity';

@Entity()
export class Node {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => WorkflowVersion, workflowVersion => workflowVersion.nodes)
  workflowVersion: WorkflowVersion;

  @Column()
  type: string;

  @Column({ type: 'json' })
  position_3d: { x: number; y: number; z: number };

  @Column({ type: 'json', nullable: true })
  configuration?: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}