package com.ft_chess.ft_trans.entities;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Getter
@Setter
@Table(name="elo")
public class Elo {
    @EmbeddedId
    private EloPrivateKey key;

    @Column(name="rating_value")
    private double ratingValue;
}
