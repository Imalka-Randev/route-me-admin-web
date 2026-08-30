import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, message, Layout, Row, Col } from 'antd';
import { LockOutlined, UserOutlined, SafetyCertificateOutlined, EnvironmentOutlined, GlobalOutlined, LineChartOutlined } from '@ant-design/icons';
import { loginUser } from '../../services/firebase';

const { Title, Text, Paragraph } = Typography;
const { Content } = Layout;

const Login = () => {
    const [loading, setLoading] = useState(false);

    const onFinish = async (values) => {
        setLoading(true);
        try {
            await loginUser(values.email, values.password);
            message.success('Login successful!');
        } catch (error) {
            console.error('Login error:', error);
            message.error(error.message || 'Failed to log in. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Layout style={{ minHeight: '100vh', background: 'url(/admin_bg.jpg) center/cover no-repeat', position: 'relative' }}>
            {/* Dark overlay for readability */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.75)' }} />
            
            <Content style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '40px 20px' }}>
                <div style={{ width: '100%', maxWidth: '1200px', margin: '0 auto' }}>
                    
                    {/* Title placed above the columns so it doesn't affect height matching */}
                    <div style={{ marginBottom: '40px' }}>
                        <Title style={{ color: 'white', fontSize: '3rem', marginBottom: '8px', fontWeight: 800 }}>Smart Dynamic Navigation</Title>
                        <Title level={2} style={{ color: '#177ddc', marginTop: 0, fontWeight: 300 }}>Authority Portal</Title>
                    </div>
                    
                    <Row gutter={[48, 48]} align="stretch">
                        
                        {/* Left Column: Info & Instruction Cards */}
                        <Col xs={24} md={14} lg={16} style={{ display: 'flex' }}>
                            <Row gutter={[24, 24]} style={{ flex: 1 }} align="stretch">
                                <Col xs={24} sm={12}>
                                    <Card 
                                        bordered={false}
                                        style={{ height: '100%', background: 'rgba(31, 31, 31, 0.65)', backdropFilter: 'blur(8px)', borderRadius: '12px' }}
                                    >
                                        <EnvironmentOutlined style={{ fontSize: '28px', color: '#177ddc', marginBottom: '16px' }} />
                                        <Title level={4} style={{ color: 'white', marginTop: 0 }}>Live Incident Management</Title>
                                        <Paragraph style={{ color: '#bfbfbf', marginBottom: 0 }}>
                                            Monitor and manage road closures, traffic accidents, and dynamic roadblocks in real-time. Changes sync instantly to all mobile units.
                                        </Paragraph>
                                    </Card>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Card 
                                        bordered={false}
                                        style={{ height: '100%', background: 'rgba(31, 31, 31, 0.65)', backdropFilter: 'blur(8px)', borderRadius: '12px' }}
                                    >
                                        <SafetyCertificateOutlined style={{ fontSize: '28px', color: '#177ddc', marginBottom: '16px' }} />
                                        <Title level={4} style={{ color: 'white', marginTop: 0 }}>Emergency Response</Title>
                                        <Paragraph style={{ color: '#bfbfbf', marginBottom: 0 }}>
                                            Review and respond to SOS and help requests from citizens. Dispatch assistance and securely mark requests as resolved.
                                        </Paragraph>
                                    </Card>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Card 
                                        bordered={false}
                                        style={{ height: '100%', background: 'rgba(31, 31, 31, 0.65)', backdropFilter: 'blur(8px)', borderRadius: '12px' }}
                                    >
                                        <GlobalOutlined style={{ fontSize: '28px', color: '#177ddc', marginBottom: '16px' }} />
                                        <Title level={4} style={{ color: 'white', marginTop: 0 }}>Transit Infrastructure</Title>
                                        <Paragraph style={{ color: '#bfbfbf', marginBottom: 0 }}>
                                            Plot new bus stops and safe crossing zones on the grid. Keep the public transit network updated to ensure smooth traffic flow.
                                        </Paragraph>
                                    </Card>
                                </Col>
                                <Col xs={24} sm={12}>
                                    <Card 
                                        bordered={false}
                                        style={{ height: '100%', background: 'rgba(31, 31, 31, 0.65)', backdropFilter: 'blur(8px)', borderRadius: '12px' }}
                                    >
                                        <LineChartOutlined style={{ fontSize: '28px', color: '#177ddc', marginBottom: '16px' }} />
                                        <Title level={4} style={{ color: 'white', marginTop: 0 }}>Data-Driven Strategy</Title>
                                        <Paragraph style={{ color: '#bfbfbf', marginBottom: 0 }}>
                                            Visualize city-wide mapping data to improve traffic flow, optimize routes, and reduce congestion efficiently.
                                        </Paragraph>
                                    </Card>
                                </Col>
                            </Row>
                        </Col>

                        {/* Right Column: Login Form */}
                        <Col xs={24} md={10} lg={8} style={{ display: 'flex' }}>
                            <Card 
                                style={{ 
                                    flex: 1,
                                    display: 'flex',
                                    flexDirection: 'column',
                                    justifyContent: 'center',
                                    background: 'rgba(20, 20, 20, 0.85)', 
                                    borderColor: '#177ddc',
                                    borderWidth: '1px',
                                    boxShadow: '0 8px 32px rgba(23, 125, 220, 0.15)',
                                    backdropFilter: 'blur(12px)',
                                    borderRadius: '16px',
                                    padding: '10px'
                                }}
                            >
                                <div style={{ textAlign: 'center', marginBottom: 32 }}>
                                    <Title level={3} style={{ color: 'white', margin: 0 }}>Secure Login</Title>
                                    <Text style={{ color: '#8c8c8c' }}>Authorized personnel only</Text>
                                </div>

                                <Form
                                    name="login_form"
                                    initialValues={{ remember: true }}
                                    onFinish={onFinish}
                                    layout="vertical"
                                    size="large"
                                >
                                    <Form.Item
                                        name="email"
                                        rules={[{ required: true, message: 'Please input your Email!' }]}
                                    >
                                        <Input 
                                            prefix={<UserOutlined style={{ color: 'rgba(255,255,255,0.45)' }} />} 
                                            placeholder="Admin Email" 
                                            style={{ background: 'rgba(255,255,255,0.05)', borderColor: '#434343', color: 'white' }}
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="password"
                                        rules={[{ required: true, message: 'Please input your Password!' }]}
                                    >
                                        <Input.Password
                                            prefix={<LockOutlined style={{ color: 'rgba(255,255,255,0.45)' }} />}
                                            placeholder="Password"
                                            style={{ background: 'rgba(255,255,255,0.05)', borderColor: '#434343', color: 'white' }}
                                        />
                                    </Form.Item>

                                    <Form.Item style={{ marginBottom: 0, marginTop: 32 }}>
                                        <Button 
                                            type="primary" 
                                            htmlType="submit" 
                                            style={{ width: '100%', height: '48px', fontSize: '16px', fontWeight: 'bold' }} 
                                            loading={loading}
                                        >
                                            Access Dashboard
                                        </Button>
                                    </Form.Item>
                                </Form>
                            </Card>
                        </Col>
                    </Row>
                </div>
            </Content>
        </Layout>
    );
};

export default Login;
