package com.ft_chess.ft_trans.entities;

import java.util.Date;

import org.hibernate.annotations.DynamicInsert;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="account_status")
@DynamicInsert
public class AccountStatus {
    @Id
    @Column(name="account_id")
    private Long accountId;

    @Column(name="is_setup")
    private boolean isSetup;
    
    @Column(name="suspend_time")
    private Date suspendTime;

    @Column(name="is_banned")
    private boolean isBanned;
}
