import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, CardBody } from 'reactstrap';
import GeneralInfoTab from '../../components/SystemAdmin/UserDetailDrawer/GeneralInfoTab';
import '../../components/SystemAdmin/UserDetailDrawer/UserDetailDrawer.scss';

const Profile = () => {
    const [user, setUser] = useState(null);

    useEffect(() => {
        const authUserInfo = localStorage.getItem('authUser');
        if (authUserInfo) {
            const rawUser = JSON.parse(authUserInfo);

            const normalizedUser = {
                ...rawUser,
                name: rawUser.full_name || rawUser.fullName,
                code: rawUser.employeeCode || 'N/A',
                position: rawUser.jobTitle || 'N/A',
                department: rawUser.orgName || 'N/A',
                status: 'active' 
            };
            setUser(normalizedUser);
        }
    }, []);

    if (!user) return <div className="p-5 text-center">Loading profile...</div>;

    return (
        <div className="page-content">
            <Container fluid>
                <Row>
                    <Col lg={12}>
                        <Card>
                            <CardBody className="p-0">
                                <div className="user-detail-drawer-content p-4">
                                    <h4 className="mb-4">Hồ sơ cá nhân</h4>
                                    <div className="tab-content-wrapper">
                                        <GeneralInfoTab user={user} />
                                    </div>
                                </div>
                            </CardBody>
                        </Card>
                    </Col>
                </Row>
            </Container>
        </div>
    );
};

export default Profile;
