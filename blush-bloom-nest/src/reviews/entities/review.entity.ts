import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'reviews' })
export class Review {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 40 })
  name: string;

  @Column({ type: 'integer' })
  rating: number;

  @Column({ type: 'varchar', length: 300 })
  comment: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
