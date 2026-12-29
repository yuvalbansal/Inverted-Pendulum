export interface PIDConfiguration {
    angularKp: number;
    angularKi: number;
    angularKd: number;
    linearKp: number;
    linearKi: number;
    linearKd: number;
    setpoint?: number;
    outputLimit?: number;
    integralLimit?: number;
}