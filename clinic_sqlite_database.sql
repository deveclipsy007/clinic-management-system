-- =============================================
-- Sistema de Gerenciamento de Consultas Clínicas
-- Base de Dados SQLite
-- =============================================

-- Habilitar chaves estrangeiras
PRAGMA foreign_keys = ON;

-- =============================================
-- Tabela de Pacientes
-- =============================================
CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(100),
    birth_date DATE,
    cpf VARCHAR(14) UNIQUE,
    address TEXT,
    medical_history TEXT,
    emergency_contact VARCHAR(100),
    emergency_phone VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Tabela de Médicos
-- =============================================
CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(100) NOT NULL,
    specialty VARCHAR(50) NOT NULL,
    crm VARCHAR(20) UNIQUE NOT NULL,
    phone VARCHAR(20),
    email VARCHAR(100),
    schedule_start TIME DEFAULT '08:00',
    schedule_end TIME DEFAULT '18:00',
    consultation_duration INTEGER DEFAULT 30, -- em minutos
    active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- =============================================
-- Tabela de Especialidades
-- =============================================
CREATE TABLE IF NOT EXISTS specialties (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    active BOOLEAN DEFAULT 1
);

-- =============================================
-- Tabela de Consultas
-- =============================================
CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER NOT NULL,
    doctor_id INTEGER NOT NULL,
    appointment_date DATE NOT NULL,
    appointment_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'agendado' CHECK (status IN ('agendado', 'realizado', 'cancelado', 'remarcado')),
    notes TEXT,
    symptoms TEXT,
    diagnosis TEXT,
    prescription TEXT,
    follow_up_date DATE,
    consultation_fee DECIMAL(10,2),
    payment_status VARCHAR(20) DEFAULT 'pendente' CHECK (payment_status IN ('pendente', 'pago', 'cancelado')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
    FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE RESTRICT,
    
    -- Evitar consultas duplicadas no mesmo horário para o mesmo médico
    UNIQUE(doctor_id, appointment_date, appointment_time)
);

-- =============================================
-- Tabela de Histórico de Consultas (Log)
-- =============================================
CREATE TABLE IF NOT EXISTS appointment_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    appointment_id INTEGER NOT NULL,
    old_status VARCHAR(20),
    new_status VARCHAR(20),
    old_date DATE,
    new_date DATE,
    old_time TIME,
    new_time TIME,
    reason TEXT,
    changed_by VARCHAR(100),
    changed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (appointment_id) REFERENCES appointments(id) ON DELETE CASCADE
);

-- =============================================
-- Índices para Otimização
-- =============================================
CREATE INDEX IF NOT EXISTS idx_appointments_date ON appointments(appointment_date);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_status ON appointments(status);
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
CREATE INDEX IF NOT EXISTS idx_doctors_specialty ON doctors(specialty);
CREATE INDEX IF NOT EXISTS idx_appointments_datetime ON appointments(appointment_date, appointment_time);

-- =============================================
-- Triggers para Auditoria
-- =============================================

-- Trigger para atualizar updated_at automaticamente
CREATE TRIGGER IF NOT EXISTS update_patients_timestamp 
    AFTER UPDATE ON patients
BEGIN
    UPDATE patients SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_doctors_timestamp 
    AFTER UPDATE ON doctors
BEGIN
    UPDATE doctors SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_appointments_timestamp 
    AFTER UPDATE ON appointments
BEGIN
    UPDATE appointments SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Trigger para log de mudanças em consultas
CREATE TRIGGER IF NOT EXISTS log_appointment_changes 
    AFTER UPDATE ON appointments
    WHEN OLD.status != NEW.status OR OLD.appointment_date != NEW.appointment_date OR OLD.appointment_time != NEW.appointment_time
BEGIN
    INSERT INTO appointment_history (
        appointment_id, old_status, new_status, old_date, new_date, 
        old_time, new_time, reason, changed_by
    ) VALUES (
        NEW.id, OLD.status, NEW.status, OLD.appointment_date, NEW.appointment_date,
        OLD.appointment_time, NEW.appointment_time, 'Alteração automática', 'Sistema'
    );
END;

-- =============================================
-- Views Úteis para Relatórios
-- =============================================

-- View com informações completas das consultas
CREATE VIEW IF NOT EXISTS appointment_details AS
SELECT 
    a.id,
    a.appointment_date,
    a.appointment_time,
    a.status,
    a.notes,
    a.symptoms,
    a.diagnosis,
    a.prescription,
    a.consultation_fee,
    a.payment_status,
    p.name AS patient_name,
    p.phone AS patient_phone,
    p.email AS patient_email,
    d.name AS doctor_name,
    d.specialty AS doctor_specialty,
    d.crm AS doctor_crm,
    a.created_at,
    a.updated_at
FROM appointments a
JOIN patients p ON a.patient_id = p.id
JOIN doctors d ON a.doctor_id = d.id;

-- View para consultas do dia
CREATE VIEW IF NOT EXISTS today_appointments AS
SELECT * FROM appointment_details 
WHERE appointment_date = DATE('now', 'localtime')
ORDER BY appointment_time;

-- View para consultas pendentes
CREATE VIEW IF NOT EXISTS pending_appointments AS
SELECT * FROM appointment_details 
WHERE status = 'agendado' AND appointment_date >= DATE('now', 'localtime')
ORDER BY appointment_date, appointment_time;

-- View para estatísticas mensais
CREATE VIEW IF NOT EXISTS monthly_stats AS
SELECT 
    strftime('%Y-%m', appointment_date) AS month_year,
    COUNT(*) AS total_appointments,
    COUNT(CASE WHEN status = 'realizado' THEN 1 END) AS completed,
    COUNT(CASE WHEN status = 'cancelado' THEN 1 END) AS cancelled,
    COUNT(CASE WHEN status = 'agendado' THEN 1 END) AS scheduled,
    SUM(CASE WHEN payment_status = 'pago' THEN consultation_fee ELSE 0 END) AS total_revenue
FROM appointments
GROUP BY strftime('%Y-%m', appointment_date)
ORDER BY month_year DESC;

-- =============================================
-- Inserção de Dados Iniciais
-- =============================================

-- Especialidades
INSERT OR IGNORE INTO specialties (name, description) VALUES
('Cardiologia', 'Especialidade médica que se dedica ao diagnóstico e tratamento das doenças que acometem o coração'),
('Pediatria', 'Especialidade médica dedicada à assistência à criança e ao adolescente'),
('Clínica Geral', 'Especialidade médica que trata de pacientes adultos, atuando na promoção da saúde'),
('Dermatologia', 'Especialidade médica que se ocupa do diagnóstico, tratamento e prevenção de doenças da pele'),
('Ortopedia', 'Especialidade médica que cuida da saúde relacionada aos elementos do aparelho locomotor'),
('Ginecologia', 'Especialidade médica que cuida da saúde do sistema reprodutor feminino'),
('Neurologia', 'Especialidade médica que trata dos distúrbios estruturais do sistema nervoso'),
('Oftalmologia', 'Especialidade médica que investiga e trata as doenças relacionadas aos olhos'),
('Psiquiatria', 'Especialidade médica que se dedica à prevenção, atendimento, diagnóstico, tratamento e reabilitação dos transtornos mentais');

-- Médicos
INSERT OR IGNORE INTO doctors (name, specialty, crm, phone, email, consultation_duration) VALUES
('Dr. João Silva', 'Cardiologia', 'CRM-SP 123456', '(11) 99999-1111', 'joao.silva@clinica.com', 45),
('Dra. Maria Santos', 'Pediatria', 'CRM-SP 234567', '(11) 99999-2222', 'maria.santos@clinica.com', 30),
('Dr. Pedro Lima', 'Clínica Geral', 'CRM-SP 345678', '(11) 99999-3333', 'pedro.lima@clinica.com', 30),
('Dra. Ana Costa', 'Dermatologia', 'CRM-SP 456789', '(11) 99999-4444', 'ana.costa@clinica.com', 20),
('Dr. Carlos Oliveira', 'Ortopedia', 'CRM-SP 567890', '(11) 99999-5555', 'carlos.oliveira@clinica.com', 40),
('Dra. Fernanda Rocha', 'Ginecologia', 'CRM-SP 678901', '(11) 99999-6666', 'fernanda.rocha@clinica.com', 30),
('Dr. Roberto Mendes', 'Neurologia', 'CRM-SP 789012', '(11) 99999-7777', 'roberto.mendes@clinica.com', 45),
('Dra. Juliana Alves', 'Oftalmologia', 'CRM-SP 890123', '(11) 99999-8888', 'juliana.alves@clinica.com', 25),
('Dr. Marcos Ferreira', 'Psiquiatria', 'CRM-SP 901234', '(11) 99999-9999', 'marcos.ferreira@clinica.com', 50);

-- Pacientes de exemplo
INSERT OR IGNORE INTO patients (name, phone, email, birth_date, cpf, address, emergency_contact, emergency_phone) VALUES
('Ana Silva Souza', '(11) 98765-4321', 'ana.silva@email.com', '1985-03-15', '123.456.789-01', 'Rua das Flores, 123 - São Paulo/SP', 'José Silva', '(11) 91234-5678'),
('Carlos Roberto Santos', '(11) 97654-3210', 'carlos.santos@email.com', '1990-07-22', '234.567.890-12', 'Av. Paulista, 456 - São Paulo/SP', 'Maria Santos', '(11) 92345-6789'),
('Mariana Costa Lima', '(11) 96543-2109', 'mariana.lima@email.com', '1978-12-03', '345.678.901-23', 'Rua Augusta, 789 - São Paulo/SP', 'Pedro Lima', '(11) 93456-7890'),
('José Fernando Oliveira', '(11) 95432-1098', 'jose.oliveira@email.com', '1965-09-18', '456.789.012-34', 'Alameda Santos, 321 - São Paulo/SP', 'Ana Oliveira', '(11) 94567-8901'),
('Beatriz Almeida Rocha', '(11) 94321-0987', 'beatriz.rocha@email.com', '1992-11-07', '567.890.123-45', 'Rua Oscar Freire, 654 - São Paulo/SP', 'Carlos Rocha', '(11) 95678-9012'),
('Ricardo Mendes Silva', '(11) 93210-9876', 'ricardo.silva@email.com', '1980-04-25', '678.901.234-56', 'Rua Consolação, 987 - São Paulo/SP', 'Lucia Silva', '(11) 96789-0123'),
('Claudia Ferreira Santos', '(11) 92109-8765', 'claudia.santos@email.com', '1988-08-14', '789.012.345-67', 'Av. Brigadeiro Faria Lima, 147 - São Paulo/SP', 'Roberto Santos', '(11) 97890-1234'),
('Paulo Henrique Costa', '(11) 91098-7654', 'paulo.costa@email.com', '1975-01-30', '890.123.456-78', 'Rua Bela Cintra, 258 - São Paulo/SP', 'Silvia Costa', '(11) 98901-2345');

-- Consultas de exemplo para hoje e próximos dias
INSERT OR IGNORE INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, notes, consultation_fee, payment_status) VALUES
-- Consultas de hoje
(1, 1, DATE('now'), '09:00', 'agendado', 'Primeira consulta - dor no peito e palpitações', 250.00, 'pendente'),
(2, 2, DATE('now'), '10:30', 'agendado', 'Consulta de rotina - vacinas em dia', 180.00, 'pago'),
(3, 3, DATE('now'), '14:00', 'agendado', 'Dor de cabeça frequente', 200.00, 'pendente'),
(4, 4, DATE('now'), '15:30', 'agendado', 'Manchas na pele', 150.00, 'pago'),

-- Consultas de amanhã
(5, 5, DATE('now', '+1 day'), '08:30', 'agendado', 'Dor no joelho após exercício', 300.00, 'pendente'),
(6, 6, DATE('now', '+1 day'), '09:00', 'agendado', 'Exame preventivo anual', 220.00, 'pendente'),
(7, 7, DATE('now', '+1 day'), '11:00', 'agendado', 'Dor de cabeça e tontura', 280.00, 'pago'),
(8, 8, DATE('now', '+1 day'), '14:30', 'agendado', 'Verificação da visão', 160.00, 'pendente'),

-- Consultas da próxima semana
(1, 3, DATE('now', '+7 days'), '08:00', 'agendado', 'Retorno - resultado de exames', 200.00, 'pendente'),
(3, 1, DATE('now', '+8 days'), '10:00', 'agendado', 'Acompanhamento cardiológico', 250.00, 'pendente'),
(5, 2, DATE('now', '+9 days'), '15:00', 'agendado', 'Consulta para filho de 8 anos', 180.00, 'pago'),

-- Consultas passadas (realizadas)
(2, 1, DATE('now', '-3 days'), '09:30', 'realizado', 'Consulta realizada - paciente estável', 250.00, 'pago'),
(4, 3, DATE('now', '-5 days'), '14:00', 'realizado', 'Exames solicitados - retorno em 1 semana', 200.00, 'pago'),
(6, 4, DATE('now', '-7 days'), '10:30', 'realizado', 'Tratamento prescrito para acne', 150.00, 'pago'),

-- Consultas canceladas
(7, 5, DATE('now', '-2 days'), '16:00', 'cancelado', 'Paciente cancelou por motivos pessoais', 300.00, 'cancelado'),
(8, 6, DATE('now', '-1 day'), '11:30', 'cancelado', 'Reagendado para próxima semana', 220.00, 'cancelado');

-- =============================================
-- Funções Úteis (Stored Procedures equivalentes)
-- =============================================

-- Para buscar horários disponíveis de um médico em uma data
CREATE VIEW IF NOT EXISTS available_slots AS
WITH RECURSIVE time_slots(slot_time) AS (
    SELECT '08:00' as slot_time
    UNION ALL
    SELECT time(slot_time, '+30 minutes')
    FROM time_slots
    WHERE slot_time < '17:30'
)
SELECT 
    d.id as doctor_id,
    d.name as doctor_name,
    DATE('now') as check_date,
    ts.slot_time,
    CASE 
        WHEN a.appointment_time IS NULL THEN 'disponível'
        ELSE 'ocupado'
    END as status
FROM doctors d
CROSS JOIN time_slots ts
LEFT JOIN appointments a ON (
    a.doctor_id = d.id 
    AND a.appointment_date = DATE('now')
    AND a.appointment_time = ts.slot_time
    AND a.status != 'cancelado'
)
WHERE d.active = 1
ORDER BY d.name, ts.slot_time;

-- =============================================
-- Configurações finais
-- =============================================

-- Configurar formato de data brasileiro
PRAGMA date_format = 'dd/mm/yyyy';

-- Otimizar performance
PRAGMA journal_mode = WAL;
PRAGMA synchronous = NORMAL;
PRAGMA cache_size = 10000;
PRAGMA temp_store = memory;

-- =============================================
-- Exemplos de Consultas Úteis
-- =============================================

/*
-- Buscar consultas de hoje
SELECT * FROM today_appointments;

-- Buscar consultas pendentes
SELECT * FROM pending_appointments;

-- Estatísticas do mês atual
SELECT * FROM monthly_stats WHERE month_year = strftime('%Y-%m', 'now');

-- Buscar horários disponíveis para um médico específico
SELECT * FROM available_slots WHERE doctor_id = 1;

-- Relatório de faturamento mensal
SELECT 
    strftime('%Y-%m', appointment_date) as mes,
    COUNT(*) as total_consultas,
    SUM(consultation_fee) as faturamento_total,
    SUM(CASE WHEN payment_status = 'pago' THEN consultation_fee ELSE 0 END) as recebido,
    SUM(CASE WHEN payment_status = 'pendente' THEN consultation_fee ELSE 0 END) as pendente
FROM appointments 
WHERE status = 'realizado'
GROUP BY strftime('%Y-%m', appointment_date)
ORDER BY mes DESC;

-- Médicos mais procurados
SELECT 
    d.name,
    d.specialty,
    COUNT(a.id) as total_consultas,
    AVG(a.consultation_fee) as preco_medio
FROM doctors d
LEFT JOIN appointments a ON d.id = a.doctor_id
WHERE a.status != 'cancelado'
GROUP BY d.id, d.name, d.specialty
ORDER BY total_consultas DESC;

-- Pacientes com mais consultas
SELECT 
    p.name,
    p.phone,
    COUNT(a.id) as total_consultas,
    MAX(a.appointment_date) as ultima_consulta
FROM patients p
LEFT JOIN appointments a ON p.id = a.patient_id
GROUP BY p.id, p.name, p.phone
HAVING total_consultas > 0
ORDER BY total_consultas DESC;
*/