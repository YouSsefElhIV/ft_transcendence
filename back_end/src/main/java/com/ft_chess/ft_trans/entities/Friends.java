package com.ft_chess.ft_trans.entities;

import java.sql.Timestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Getter 
@Setter 
@Table (name = "friends")
public class Friends  {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column (name = "id")
    private Long id;

    @Column (name = "sender_id")
    private Long senderId;

    @Column (name = "reciever_id")
    private Long recieverId;

    @Column (name = "status")
    private String status;

    @Column (name = "update_at")
    @UpdateTimestamp
    private Timestamp updateAt;

    @Column (name="who_block")
    private Long whoBlock;

}
