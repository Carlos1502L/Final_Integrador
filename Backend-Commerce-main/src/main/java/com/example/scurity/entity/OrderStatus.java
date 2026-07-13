package com.example.scurity.entity;

public enum OrderStatus {
    ORDEN_RECIBIDA,
    EN_CAMINO,
    RECIBIDO,
    CANCELADO;

    public boolean canTransitionTo(OrderStatus newStatus) {
        return switch (this) {
            case ORDEN_RECIBIDA -> newStatus == EN_CAMINO || newStatus == CANCELADO;
            case EN_CAMINO -> newStatus == RECIBIDO || newStatus == CANCELADO;
            case RECIBIDO -> false;
            case CANCELADO -> false;
        };
    }

    public String rejectionReason() {
        return switch (this) {
            case RECIBIDO -> "no se puede cambiar el estado una vez entregado";
            case CANCELADO -> "no se puede cambiar el estado una vez cancelado";
            default -> "transición de estado no válida desde " + this;
        };
    }
}
