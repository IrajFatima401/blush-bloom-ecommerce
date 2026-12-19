import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CartItem } from './cart-item.entity';
import { PromoCode } from './promo-code.entity';

@Entity({ name: 'carts' })
export class Cart {
  @PrimaryColumn({ type: 'varchar', length: 50, default: 'default' })
  id: string;

  @Column({ name: 'promo_code', type: 'varchar', length: 30, nullable: true })
  promoCode: string | null;

  @ManyToOne(() => PromoCode, { nullable: true, onDelete: 'SET NULL', eager: true })
  @JoinColumn({ name: 'promo_code', referencedColumnName: 'code' })
  promo: PromoCode | null;

  @OneToMany(() => CartItem, (item) => item.cart, { cascade: true })
  items: CartItem[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
