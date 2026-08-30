import React from 'react';
import { Layout, Typography, Button, Space, message, Dropdown } from 'antd';
import { UnorderedListOutlined, SettingOutlined, LogoutOutlined, MoreOutlined } from '@ant-design/icons';
import IncidentDrawer from './IncidentDrawer';
import { logoutUser } from '../../services/firebase';

const { Header, Content } = Layout;
const { Title } = Typography;

const MainLayout = ({ children, incidents, onDeleteIncident, onZoomToIncident, onEditIncident, drawerOpen, setDrawerOpen, layoutEditMode, setLayoutEditMode }) => {

    const handleLogout = async () => {
        try {
            await logoutUser();
            message.success('Logged out successfully');
        } catch (error) {
            console.error('Logout error:', error);
            message.error('Failed to log out');
        }
    };

    return (
        <Layout style={{ height: '100vh', overflow: 'hidden' }}>
            <Header style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 24px',
                borderBottom: '1px solid #303030'
            }}>
                <Title level={4} style={{ color: 'white', margin: 0 }}>
                    Smart Dynamic Navigation System - Authority Portal
                </Title>
                <Space>
                    <Button 
                        type={layoutEditMode ? 'primary' : 'default'}
                        icon={<SettingOutlined />}
                        onClick={() => setLayoutEditMode(!layoutEditMode)}
                        title={layoutEditMode ? "Save Layout" : "Edit Layout"}
                    >
                        {layoutEditMode ? 'Save Layout' : ''}
                    </Button>
                    <Button 
                        type="primary" 
                        icon={<UnorderedListOutlined />}
                        onClick={() => setDrawerOpen(true)}
                    >
                        View Incidents
                    </Button>
                    <Dropdown
                        menu={{
                            items: [
                                {
                                    key: 'logout',
                                    danger: true,
                                    icon: <LogoutOutlined />,
                                    label: 'Logout',
                                    onClick: handleLogout,
                                }
                            ]
                        }}
                        placement="bottomRight"
                        trigger={['click']}
                    >
                        <Button type="text" style={{ color: 'white' }} icon={<MoreOutlined style={{ fontSize: '20px' }} />} />
                    </Dropdown>
                </Space>
            </Header>
            <Layout>
                <Content style={{ position: 'relative' }}>
                    {children}
                </Content>
            </Layout>

            <IncidentDrawer 
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                incidents={incidents}
                onDeleteIncident={onDeleteIncident}
                onZoomToIncident={onZoomToIncident}
                onEditIncident={onEditIncident}
            />
        </Layout>
    );
};

export default MainLayout;
